import 'dotenv/config';
import { app } from './config/app';
import { initDatabase } from './config/database';
import { templateService } from './services/template.service';
import { logger } from './utils';

const PORT = process.env.PORT || 3001;

async function startServer(): Promise<void> {
  try {
    initDatabase();
    await templateService.syncTemplates();

    app.listen(PORT, () => {
      logger.info(`服务器运行在 http://localhost:${PORT}`);
    });
  } catch (error) {
    logger.error('服务器启动失败:', error);
    process.exit(1);
  }
}

startServer();
