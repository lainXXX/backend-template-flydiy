import {fs, path, MD, env, ejs, util, _fn} from '@flydiy/sandbox';

export async function main() {

    const projectInfo = MD.projectInfo;

    // 代码源文件的基础路径
    const autoSourceBasePath = `${fs.getAlias("projectCode")}-auto/src/main/java/${fs.getAlias("basePackage")}/auto`;
    // Ejs模版文件基础路径
    const autoEjsBasePath = '{projectCode}-auto/src/main/java/{basePackage}/auto';

        // service
        await fs.writeFile(`${autoSourceBasePath}/service/connector/ConnectorService.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/service/connector/ConnectorService.ftpl.ejs`),
            {
                projectInfo: projectInfo
            }));

        // serviceImpl
        await fs.writeFile(`${autoSourceBasePath}/service/connector/impl/ConnectorServiceImpl.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/service/connector/impl/ConnectorServiceImpl.ftpl.ejs`),
            {
                projectInfo: projectInfo
            }));


}
