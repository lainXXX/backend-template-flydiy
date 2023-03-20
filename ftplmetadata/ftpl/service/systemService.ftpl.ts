import {fs, path, MD, env, ejs, util, _fn} from '@flydiy/sandbox';

export async function main() {
    const projectInfo = MD.projectInfo;
    const tableRelations = MD.tableRelations;
    const baseDependence = MD.projectInfo.baseDependence;

    // 主键id数据类型
    let idType = null;
    // 类名
    let className = null;
    // Ejs模版文件基础路径
    const autoEjsBasePath = '{projectCode}-auto/src/main/java/{basePackage}/auto';
    // 代码源文件的基础路径
    const autoSourceBasePath = `${fs.getAlias("projectCode")}-auto/src/main/java/${fs.getAlias("basePackage")}/auto`;

    // operate log
    await fs.writeFile(`${autoSourceBasePath}/service/system/AppOperateLogService.java`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/service/system/AppOperateLogService.ftpl.ejs`),
        {
            tableRelations: tableRelations,
            projectInfo: projectInfo,
            className: className,
            idType: idType,
            baseDependence: baseDependence,
            util: util,
            fn: _fn
        }));

    await fs.writeFile(`${autoSourceBasePath}/service/system/impl/AppOperateLogServiceImpl.java`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/service/system/impl/AppOperateLogServiceImpl.ftpl.ejs`),
        {
            tableRelations: tableRelations,
            projectInfo: projectInfo,
            className: className,
            idType: idType,
            baseDependence: baseDependence,
            util: util,
            fn: _fn
        }));
}
