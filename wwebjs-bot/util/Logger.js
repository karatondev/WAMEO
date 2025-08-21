class Logger {
    static log(guid, message) {
      console.log(`[LOG] ${new Date().toISOString()} - ${guid}: ${message}`);
    }
  
    static info(guid, message) {
      console.info(`[INFO] ${new Date().toISOString()} - ${guid}: ${message}`);
    }
  
    static warn(guid, message) {
      console.warn(`[WARN] ${new Date().toISOString()} - ${guid}: ${message}`);
    }
  
    static error(guid, message) {
      console.error(`[ERROR] ${new Date().toISOString()} - ${guid}: ${message}`);
    }
  }
  
module.exports = Logger;