import {ejs, fs} from '@flydiy/sandbox';
import {ConnectorAINode_7_0} from "../../hook/entity/7.0/logic-7.0";
import {MainHandler} from "../../handler.interface";

export function register() {
    return new ConnectorServiceFtpl();
}

export class ConnectorServiceFtpl extends MainHandler {


    in: {
        projectInfo: any,
        connectors: any,
        projectCode: any,
        basePackage: any,
    }

    init(MD: any) {
        this.in = {
            projectInfo: MD.projectInfo,
            connectors: MD.connectors,
            projectCode: MD.projectCode,
            basePackage: MD.basePackage,
        }

    }

    async action() {

        const projectInfo = this.in.projectInfo;
        const connectors: ConnectorAINode_7_0[] = this.in.connectors;

        // 代码源文件的基础路径
        const autoSourceBasePath = `${this.in.projectCode}-auto/src/main/java/${this.in.basePackage}/auto`;
        // Ejs模版文件基础路径
        const autoEjsBasePath = '{projectCode}-auto/src/main/java/{basePackage}/auto';
        // 代码源文件的基础路径api包
        const autoSourceApiBasePath = `${this.in.projectCode}-auto-api/src/main/java/${this.in.basePackage}/auto`;
        // Ejs模版文件基础路径api包
        const autoEjsApiBasePath = '{projectCode}-auto-api/src/main/java/{basePackage}/auto';
        // 代码源文件的基础路径service包
        const autoSourceServiceBasePath = `${this.in.projectCode}-auto-service/src/main/java/${this.in.basePackage}/auto`;

        if (projectInfo.isDubbo) {
            // remoteService
            await fs.writeFile(`${autoSourceApiBasePath}/service/connector/ConnectorRemoteService.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/service/connector/ConnectorRemoteService.ftpl.ejs`),
                {
                    projectInfo: projectInfo,
                    connectors: connectors,
                }));

            // service
            await fs.writeFile(`${autoSourceServiceBasePath}/service/connector/ConnectorService.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/service/connector/ConnectorService.ftpl.ejs`),
                {
                    projectInfo: projectInfo,
                    connectors: connectors,
                }));

            // serviceImpl
            await fs.writeFile(`${autoSourceServiceBasePath}/service/connector/impl/ConnectorServiceImpl.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/service/connector/impl/ConnectorServiceImpl.ftpl.ejs`),
                {
                    projectInfo: projectInfo,
                    connectors: connectors,
                }));
        } else {
            // service
            await fs.writeFile(`${autoSourceBasePath}/service/connector/ConnectorService.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/service/connector/ConnectorService.ftpl.ejs`),
                {
                    projectInfo: projectInfo,
                    connectors: connectors,
                }));

            // serviceImpl
            await fs.writeFile(`${autoSourceBasePath}/service/connector/impl/ConnectorServiceImpl.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/service/connector/impl/ConnectorServiceImpl.ftpl.ejs`),
                {
                    projectInfo: projectInfo,
                    connectors: connectors,
                }));
        }

    }
}
