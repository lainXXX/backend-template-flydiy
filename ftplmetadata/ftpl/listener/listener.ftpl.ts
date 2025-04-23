import {ejs, fs, util} from '@flydiy/sandbox';
import {MainHandler} from "../../handler.interface";

export function register() {
    return new ListenerFtpl();
}

export class ListenerFtpl extends MainHandler {


    in: {
        projectInfo: any,
        baseDependence: any,
        tables: any,
        projectCode: any,
        basePackage: any,
    }

    init(MD: any) {
        this.in = {
            projectInfo: MD.projectInfo,
            baseDependence: MD.projectInfo.baseDependence,
            tables: MD.tables,
            projectCode: MD.projectCode,
            basePackage: MD.basePackage,
        }

    }

    async action() {

        const tables = this.in.tables;
        const projectInfo = this.in.projectInfo;
        const baseDependence = this.in.baseDependence;

        // 数据表模型类名前缀
        const tableClassNamePrefix = projectInfo.tableClassNamePrefix;

        let basePackage = projectInfo.basePackage + ".auto.listener";

        // Ejs模版文件基础路径
        const autoEjsBasePath = '{projectCode}-auto/src/main/java/{basePackage}/auto';
        // 代码源文件的基础路径
        const autoSourceBasePath = `${this.in.projectCode}-auto/src/main/java/${this.in.basePackage}/auto`;

        if (tables == null || tables.length == 0) {
            return;
        }

        let allListeners: any[] = [];

        // 生成新版流程默认的回调事件监听器
        if (projectInfo.templateCode === 'server-runtime') {
            await fs.writeFile(`${autoSourceBasePath}/listener/ProcessEventListenerImpl.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/listener/ProcessEventListenerImpl.ftpl.ejs`),
                {
                    metadata: allListeners,
                    projectInfo: projectInfo,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    util: util,
                }));

            await fs.writeFile(`${autoSourceBasePath}/listener/BusinessDataUpdateListenerImpl.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/listener/BusinessDataUpdateListenerImpl.ftpl.ejs`),
                {
                    metadata: allListeners,
                    projectInfo: projectInfo,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    util: util,
                }));
        }

        // 生成包信息
        await fs.writeFile(`${autoSourceBasePath}/listener/package-info.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/listener/package-info.ftpl.ejs`),
            {basePackage: basePackage}));
    }

}
