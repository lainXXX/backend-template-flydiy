import {ejs, fs, util} from '@flydiy/sandbox';
import {MainHandler} from "../../handler.interface";

export function register() {
    return new DaoFtpl();
}

export class DaoFtpl extends MainHandler {


    in: {
        projectInfo: any,
        baseDependence: any,
        projectCode: any,
        basePackage: any,
    }

    init(MD: any) {
        this.in = {
            projectInfo: MD.projectInfo,
            baseDependence: MD.projectInfo.baseDependence,
            projectCode: MD.projectCode,
            basePackage: MD.basePackage,
        }

    }

    async action() {
        const projectInfo = this.in.projectInfo;
        const baseDependence = this.in.baseDependence;

        // Ejs模版文件基础路径
        const autoEjsBasePath = '{projectCode}-auto/src/main/java/{basePackage}/auto';
        // 代码源文件的基础路径
        const autoSourceBasePath = `${this.in.projectCode}-auto/src/main/java/${this.in.basePackage}/auto`;
        // XML模版文件基础路径
        const autoXmlBasePath = `${this.in.projectCode}-auto/src/main/resources/mapper/auto`;

        // 生成操作日志的Mapper
        let basePackage = projectInfo.basePackage + ".auto.dao";
        let appOperateLogMapperImports: string[] = [];
        appOperateLogMapperImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.AppOperateLogPageListQuery;`);
        appOperateLogMapperImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.AppOperateLogPO;`);
        await fs.writeFile(`${autoSourceBasePath}/dao/AppOperateLogMapper.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/dao/AppOperateLogMapper.ftpl.ejs`),
            {
                appOperateLogMapperImports: appOperateLogMapperImports,
                basePackage: basePackage,
                projectInfo: projectInfo,
                baseDependence: baseDependence,
                util: util,
            }));
        // 生成操作日志的Mapper xml
        let namespace = projectInfo.basePackage + ".auto.dao.AppOperateLogMapper";
        let resultType = projectInfo.basePackage + ".auto.pojo.po.AppOperateLogPO";
        await fs.writeFile(`/${autoXmlBasePath}/AppOperateLogMapper.xml`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/mapper/AppOperateLogMapperXml.ftpl.ejs`),
            {
                namespace: namespace,
                resultType: resultType,
                projectInfo: projectInfo,
                baseDependence: baseDependence,
                util: util,
            }));

        // 生成序列号信息的Mapper
        let appSequenceInfoMapperImports: string[] = [];
        appSequenceInfoMapperImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.AppSequenceInfoQuery;`);
        appSequenceInfoMapperImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.AppSequenceInfoPO;`);
        await fs.writeFile(`${autoSourceBasePath}/dao/AppSequenceInfoMapper.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/dao/AppSequenceInfoMapper.ftpl.ejs`),
            {
                basePackage: basePackage,
                appSequenceInfoMapperImports: appSequenceInfoMapperImports,
                projectInfo: projectInfo,
                baseDependence: baseDependence,
                util: util,
            }));
        // 生成序列号信息的Mapper xml
        namespace = projectInfo.basePackage + ".auto.dao.AppSequenceInfoMapper";
        resultType = projectInfo.basePackage + ".auto.pojo.po.AppSequenceInfoPO";
        await fs.writeFile(`/${autoXmlBasePath}/AppSequenceInfoMapper.xml`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/mapper/AppSequenceInfoMapperXml.ftpl.ejs`),
            {
                namespace: namespace,
                resultType: resultType,
                projectInfo: projectInfo,
                baseDependence: baseDependence,
                util: util,
            }));

        // 生成字典相关的Mapper
        if (projectInfo.isSyncDict || projectInfo.isThird) {
            if (projectInfo.templateCode !== 'server-runtime' || projectInfo.isThird) {
                await fs.writeFile(`${autoSourceBasePath}/dao/DictDataMapper.java`, await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsBasePath}/dao/DictDataMapper.ftpl.ejs`),
                    {
                        basePackage: basePackage,
                        projectInfo: projectInfo,
                        baseDependence: baseDependence,
                        util: util,
                    }));

                await fs.writeFile(`${autoSourceBasePath}/dao/DictTypeMapper.java`, await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsBasePath}/dao/DictTypeMapper.ftpl.ejs`),
                    {
                        basePackage: basePackage,
                        projectInfo: projectInfo,
                        baseDependence: baseDependence,
                        util: util,
                    }));
            }
        }

        if (projectInfo.isThird) {
            // 生成国际化配置的Mapper
            await fs.writeFile(`${autoSourceBasePath}/dao/I18nMapper.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/dao/I18nMapper.ftpl.ejs`),
                {
                    basePackage: basePackage,
                    projectInfo: projectInfo,
                    baseDependence: baseDependence,
                    util: util,
                }));
        }

        // 生成用户多选的Mapper
        await fs.writeFile(`${autoSourceBasePath}/dao/MultiUserRefMapper.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/dao/UserDeptMultipleMapper.ftpl.ejs`),
            {
                basePackage: basePackage,
                projectInfo: projectInfo,
                baseDependence: baseDependence,
                className: "MultiUserRef",
                multiField: "UserId",
                util: util,
            }));

        // 生成部门多选的Mapper
        await fs.writeFile(`${autoSourceBasePath}/dao/MultiDeptRefMapper.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/dao/UserDeptMultipleMapper.ftpl.ejs`),
            {
                basePackage: basePackage,
                projectInfo: projectInfo,
                baseDependence: baseDependence,
                className: "MultiDeptRef",
                multiField: "DeptId",
                util: util,
            }));

        // 生成常用高级搜索查询条件的Mapper
        await fs.writeFile(`${autoSourceBasePath}/dao/AdvancedSearchMapper.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/dao/AdvancedSearchMapper.ftpl.ejs`),
            {
                basePackage: basePackage,
                projectInfo: projectInfo,
                baseDependence: baseDependence,
                util: util,
            }));

        // 生成附件信息的Mapper
        await fs.writeFile(`${autoSourceBasePath}/dao/MultiFileRefMapper.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/dao/MultiFileRefMapper.ftpl.ejs`),
            {
                basePackage: basePackage,
                projectInfo: projectInfo,
                baseDependence: baseDependence,
                util: util,
            }));

        // 生成地址信息的Mapper
        await fs.writeFile(`${autoSourceBasePath}/dao/AutoAddressRefMapper.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/dao/AutoAddressRefMapper.ftpl.ejs`),
            {
                basePackage: basePackage,
                projectInfo: projectInfo,
                baseDependence: baseDependence,
                util: util,
            }));

        // 生成选项多选的Mapper
        await fs.writeFile(`${autoSourceBasePath}/dao/MultiOptionRefMapper.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/dao/UserDeptMultipleMapper.ftpl.ejs`),
            {
                basePackage: basePackage,
                projectInfo: projectInfo,
                baseDependence: baseDependence,
                className: "MultiOptionRef",
                multiField: "StringValue",
                util: util,
            }));

    }

}
