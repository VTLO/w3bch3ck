package io.github.vtlo.w3bch3ck.noderuntime;

import android.content.Context;
import android.content.pm.PackageInfo;
import android.net.ConnectivityManager;
import android.net.LinkProperties;
import android.net.Network;
import android.system.Os;
import android.util.Log;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.BufferedReader;
import java.io.File;
import java.io.FileOutputStream;
import java.io.FileReader;
import java.io.FileWriter;
import java.io.IOException;
import java.io.InputStream;
import java.net.InetAddress;
import java.util.ArrayList;
import java.util.List;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;

/**
 * Runs the w3bch3ck server (Node.js, via nodejs-mobile) inside the app.
 * It listens on 127.0.0.1:{@value #PORT}; the web UI talks to it over HTTP.
 * Node can only be started once per process, so it is started on first load.
 */
@CapacitorPlugin(name = "NodeRuntime")
public class NodeRuntimePlugin extends Plugin {
    private static final String TAG = "w3bch3ck-node";
    public static final int PORT = 38517;
    private static volatile boolean started = false;
    private static volatile String failure = null;

    static {
        System.loadLibrary("node");
        System.loadLibrary("w3bnode");
    }

    private static native int startNode(String[] arguments);

    @Override
    public void load() {
        synchronized (NodeRuntimePlugin.class) {
            if (started) return;
            started = true;
        }
        final Context ctx = getContext().getApplicationContext();
        new Thread(null, () -> {
            try {
                File project = extractProject(ctx);
                Os.setenv("TMPDIR", ctx.getCacheDir().getAbsolutePath(), true);
                Os.setenv("HOME", ctx.getFilesDir().getAbsolutePath(), true);
                Os.setenv("W3B_DNS_SERVERS", dnsServers(ctx), true);
                Os.setenv("PORT", String.valueOf(PORT), true);
                int code = startNode(new String[] { "node", new File(project, "main.js").getAbsolutePath() });
                failure = "Node.js exited with code " + code;
                Log.e(TAG, failure);
            } catch (Throwable t) {
                failure = t.toString();
                Log.e(TAG, "Embedded server failed to start", t);
            }
        }, "w3bch3ck-node", 8 * 1024 * 1024).start();
    }

    @PluginMethod
    public void info(PluginCall call) {
        JSObject r = new JSObject();
        r.put("port", PORT);
        r.put("started", started);
        r.put("error", failure);
        call.resolve(r);
    }

    /** Unzips assets/nodejs-project.zip once per installed app version. */
    private static File extractProject(Context ctx) throws Exception {
        File dir = new File(ctx.getFilesDir(), "nodejs-project");
        File marker = new File(ctx.getFilesDir(), "nodejs-project.version");
        PackageInfo pi = ctx.getPackageManager().getPackageInfo(ctx.getPackageName(), 0);
        String version = pi.versionName + "/" + pi.lastUpdateTime;
        if (dir.isDirectory() && marker.isFile() && version.equals(readFirstLine(marker))) return dir;

        deleteRecursively(dir);
        if (!dir.mkdirs()) throw new IOException("Cannot create " + dir);
        String root = dir.getCanonicalPath() + File.separator;
        byte[] buf = new byte[64 * 1024];
        try (InputStream in = ctx.getAssets().open("nodejs-project.zip");
             ZipInputStream zip = new ZipInputStream(in)) {
            ZipEntry e;
            while ((e = zip.getNextEntry()) != null) {
                File out = new File(dir, e.getName());
                if (!out.getCanonicalPath().startsWith(root)) throw new IOException("Bad zip entry " + e.getName());
                if (e.isDirectory()) { out.mkdirs(); continue; }
                File parent = out.getParentFile();
                if (parent != null) parent.mkdirs();
                try (FileOutputStream fo = new FileOutputStream(out)) {
                    int n;
                    while ((n = zip.read(buf)) > 0) fo.write(buf, 0, n);
                }
            }
        }
        try (FileWriter w = new FileWriter(marker)) { w.write(version); }
        Log.i(TAG, "Server files extracted for " + version);
        return dir;
    }

    /** Android has no /etc/resolv.conf, so pass the active network's DNS servers to Node. */
    private static String dnsServers(Context ctx) {
        List<String> out = new ArrayList<>();
        try {
            ConnectivityManager cm = (ConnectivityManager) ctx.getSystemService(Context.CONNECTIVITY_SERVICE);
            Network n = cm != null ? cm.getActiveNetwork() : null;
            LinkProperties lp = n != null ? cm.getLinkProperties(n) : null;
            if (lp != null) for (InetAddress a : lp.getDnsServers()) {
                String h = a.getHostAddress();
                if (h != null) out.add(h.replaceAll("%.*$", ""));
            }
        } catch (Exception e) {
            Log.w(TAG, "Could not read DNS servers", e);
        }
        return String.join(",", out);
    }

    private static String readFirstLine(File f) {
        try (BufferedReader r = new BufferedReader(new FileReader(f))) { return r.readLine(); } catch (IOException e) { return null; }
    }

    private static void deleteRecursively(File f) {
        File[] kids = f.listFiles();
        if (kids != null) for (File k : kids) deleteRecursively(k);
        f.delete();
    }
}
