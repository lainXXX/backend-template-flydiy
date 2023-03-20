import {fs, path, MD, env, ejs, util, _fn} from '@flydiy/sandbox';

export async function main() {

    // liquibase的changelogs为元数据的incrementalGroupSchema
    const changelogs = MD.ddl.incrementalGroupSchema;

    // Ejs模版文件基础路径
    const autoEjsBasePath = '{projectCode}-auto/src/main/resources/liquibase';
    // liquibase的基础路径
    const liquibaseBasePath = `${fs.getAlias("projectCode")}-auto/src/main/resources/liquibase`;

    let allChangelogPaths: any[] = [];

    if (changelogs != null && changelogs.length > 0) {
        // 渲染sql文件
        for (const changelog of changelogs) {
            // 日期 （目前是按年月日进行切割changelog）
            let date = changelog.date;
            // 对应liquibase的changelog文件下的changeset（多个）
            let changesets = changelog.sqlList;

            if (date && changesets) {
                // sql
                await fs.writeFile(`${liquibaseBasePath}/changelog/${date}.sql`, await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsBasePath}/changelog/changelog.sql.ftpl.ejs`),
                    {changesets: changesets, util: util,}));
                allChangelogPaths.push(date);
            }

        }
    }

    // db.changelog-master.xml
    await fs.writeFile(`${liquibaseBasePath}/db.changelog-master.xml`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/db.changelog-master.xml.ftpl.ejs`),
        {
            metadata: allChangelogPaths,
            util: util,
            fn: _fn
        }));

}