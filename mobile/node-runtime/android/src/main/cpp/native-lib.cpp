// JNI bridge: starts Node.js (nodejs-mobile) with the given arguments and
// forwards its stdout/stderr to logcat (tag "w3bch3ck-node").
#include <jni.h>
#include <android/log.h>
#include <pthread.h>
#include <unistd.h>
#include <cstdlib>
#include <cstring>
#include <string>
#include <vector>
#include "node.h"

namespace {
const char *kTag = "w3bch3ck-node";
int pipe_out[2];
int pipe_err[2];

void *pump(void *arg) {
  const int prio = arg ? ANDROID_LOG_ERROR : ANDROID_LOG_INFO;
  const int fd = arg ? pipe_err[0] : pipe_out[0];
  char buf[2048];
  ssize_t n;
  while ((n = read(fd, buf, sizeof(buf) - 1)) > 0) {
    if (buf[n - 1] == '\n') --n;
    buf[n] = '\0';
    __android_log_write(prio, kTag, buf);
  }
  return nullptr;
}

void redirectOutput() {
  setvbuf(stdout, nullptr, _IOLBF, 0);
  setvbuf(stderr, nullptr, _IONBF, 0);
  if (pipe(pipe_out) != 0 || pipe(pipe_err) != 0) return;
  dup2(pipe_out[1], STDOUT_FILENO);
  dup2(pipe_err[1], STDERR_FILENO);
  pthread_t t1, t2;
  if (pthread_create(&t1, nullptr, pump, nullptr) == 0) pthread_detach(t1);
  if (pthread_create(&t2, nullptr, pump, reinterpret_cast<void *>(1)) == 0) pthread_detach(t2);
}
}  // namespace

extern "C" JNIEXPORT jint JNICALL
Java_io_github_vtlo_w3bch3ck_noderuntime_NodeRuntimePlugin_startNode(JNIEnv *env, jclass, jobjectArray arguments) {
  const jsize argc = env->GetArrayLength(arguments);
  std::vector<std::string> args;
  size_t total = 0;
  for (jsize i = 0; i < argc; i++) {
    auto js = static_cast<jstring>(env->GetObjectArrayElement(arguments, i));
    const char *utf = env->GetStringUTFChars(js, nullptr);
    args.emplace_back(utf);
    total += args.back().size() + 1;
    env->ReleaseStringUTFChars(js, utf);
    env->DeleteLocalRef(js);
  }
  // Node requires argv strings to be contiguous in memory; it keeps the buffer for its lifetime.
  char *buffer = static_cast<char *>(calloc(total, 1));
  std::vector<char *> argv;
  char *cursor = buffer;
  for (const auto &a : args) {
    memcpy(cursor, a.c_str(), a.size());
    argv.push_back(cursor);
    cursor += a.size() + 1;
  }
  redirectOutput();
  return static_cast<jint>(node::Start(static_cast<int>(argv.size()), argv.data()));
}
