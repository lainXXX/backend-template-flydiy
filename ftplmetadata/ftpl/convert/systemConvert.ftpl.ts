import {fs, path, MD, env, ejs, util, _fn} from '@flydiy/sandbox';

export async function main() {
    const projectInfo = MD.projectInfo;
    const baseDependence = MD.projectInfo.baseDependence;

    // Ejs模版文件基础路径
    const autoEjsBasePath = '{projectCode}-auto/src/main/java/{basePackage}/auto';
    // 代码源文件的基础路径
    const autoSourceBasePath = `${fs.getAlias("projectCode")}-auto/src/main/java/${fs.getAlias("basePackage")}/auto`;

    await fs.writeFile(`${autoSourceBasePath}/convert/system/AppOperateLogConvert.java`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/convert/system/AppOperateLogConvert.ftpl.ejs`),
        {
            fn: _fn,
            projectInfo: projectInfo,
            baseDependence: baseDependence,
            util: util
        }));

}
