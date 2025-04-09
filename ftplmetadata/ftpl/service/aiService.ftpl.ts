import {ejs, fs} from '@flydiy/sandbox';
import {ConnectorAINode_7_0} from "../../hook/entity/7.0/logic-7.0";
import {MainHandler} from "../../handler.interface";
import {FN} from "../../function/util/fn.util";

export function register() {
    return new AiServiceFtpl();
}

export class AiServiceFtpl extends MainHandler {


    in: {
        projectInfo: any,
        aicompoments: any,
        projectCode: any,
        basePackage: any,
    }

    fn: {
        handleConnectorInputParams: any,
    }

    init(MD: any) {
        this.in = {
            projectInfo: MD.projectInfo,
            aicompoments: MD.aicompoments,
            projectCode: MD.projectCode,
            basePackage: MD.basePackage,
        }

        this.fn = {
            handleConnectorInputParams: FN.handleConnectorInputParams,
        }

    }

    async action() {

        const projectInfo = this.in.projectInfo;
        const aicompoments: ConnectorAINode_7_0[] = this.in.aicompoments;

        // 代码源文件的基础路径
        const autoSourceBasePath = `${this.in.projectCode}-auto/src/main/java/${this.in.basePackage}/auto`;
        // Ejs模版文件基础路径
        const autoEjsBasePath = '{projectCode}-auto/src/main/java/{basePackage}/auto';
        // 代码源文件的基础路径facade包
        const autoSourceFacadeBasePath = `${this.in.projectCode}-auto-facade/src/main/java/${this.in.basePackage}/auto`;
        // Ejs模版文件基础路径facade包
        const autoEjsFacadeBasePath = '{projectCode}-auto-facade/src/main/java/{basePackage}/auto';

        if (!projectInfo.isMonolithic) {

            // service
            await fs.writeFile(`${autoSourceBasePath}/service/ai/AiService.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/service/ai/AiService.ftpl.ejs`),
                {
                    projectInfo: projectInfo,
                    aicompoments: aicompoments,
                    fn: this.fn
                }));

            // serviceImpl
            await fs.writeFile(`${autoSourceBasePath}/service/ai/impl/AiServiceImpl.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/service/ai/impl/AiServiceImpl.ftpl.ejs`),
                {
                    projectInfo: projectInfo,
                    aicompoments: aicompoments,
                    fn: this.fn
                }));

            if (projectInfo.isDubbo) {
                // service
                await fs.writeFile(`${autoSourceFacadeBasePath}/service/ai/AiRemoteService.java`, await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsFacadeBasePath}/service/ai/AiRemoteService.ftpl.ejs`),
                    {
                        projectInfo: projectInfo,
                        aicompoments: aicompoments,
                        fn: this.fn
                    }));
            }
        }
    }
}
