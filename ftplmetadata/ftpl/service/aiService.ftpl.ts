import {fs, path, MD, env, ejs, util, _fn} from '@flydiy/sandbox';
import {ConnectorAINode_7_0} from "../../hook/entity/7.0/logic-7.0";


export async function main() {

    const projectInfo = MD.projectInfo;
    const aicompoments: ConnectorAINode_7_0[] = MD.aicompoments;

    // 代码源文件的基础路径
    const autoSourceBasePath = `${fs.getAlias("projectCode")}-auto/src/main/java/${fs.getAlias("basePackage")}/auto`;
    // Ejs模版文件基础路径
    const autoEjsBasePath = '{projectCode}-auto/src/main/java/{basePackage}/auto';

    // service
    await fs.writeFile(`${autoSourceBasePath}/service/ai/AiService.java`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/service/ai/AiService.ftpl.ejs`),
        {
            projectInfo: projectInfo,
            aicompoments: aicompoments,
            _fn: _fn
        }));

    // serviceImpl
    await fs.writeFile(`${autoSourceBasePath}/service/ai/impl/AiServiceImpl.java`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/service/ai/impl/AiServiceImpl.ftpl.ejs`),
        {
            projectInfo: projectInfo,
            aicompoments: aicompoments,
            _fn: _fn
        }));


}
