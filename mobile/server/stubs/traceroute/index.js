// Android has no traceroute binary (and apps cannot open the raw sockets it needs).
const unsupported = require('../../w3b-unsupported');
module.exports = { trace: (host, callback) => callback(unsupported('Not available in the Android app: traceroute needs a desktop operating system. Run the universal web app on a computer for it.')) };
