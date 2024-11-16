import {ejs, fs, util} from '@flydiy/sandbox';
import {MainHandler} from "../../handler.interface";

export function register() {
    return new SystemConvertFtpl();
}

export class SystemConvertFtpl extends MainHandler {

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

        let basePackage = projectInfo.basePackage + ".auto.convert.system";

        // Ejs模版文件基础路径
        const autoEjsBasePath = '{projectCode}-auto/src/main/java/{basePackage}/auto';
        // 代码源文件的基础路径
        const autoSourceBasePath = `${this.in.projectCode}-auto/src/main/java/${this.in.basePackage}/auto`;

        let appImports: string[] = [];
        appImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.AppOperateLogPageListQuery;`);
        appImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.AppOperateLogPageListVO;`);
        appImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.AppOperateLogPO;`);

        await fs.writeFile(`${autoSourceBasePath}/convert/system/AppOperateLogConvert.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/convert/system/AppOperateLogConvert.ftpl.ejs`),
            {
                projectInfo: projectInfo,
                baseDependence: baseDependence,
                basePackage: basePackage,
                appImports: appImports,
                util: util
            }));

        if (projectInfo.isSyncDict) {
            if (projectInfo.templateCode !== 'server-runtime') {
                await fs.writeFile(`${autoSourceBasePath}/convert/system/DictDataConvert.java`, await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsBasePath}/convert/system/DictDataConvert.ftpl.ejs`),
                    {
                        projectInfo: projectInfo,
                        baseDependence: baseDependence,
                        basePackage: basePackage,
                        util: util
                    }));
            }
        }

        await fs.writeFile(`${autoSourceBasePath}/convert/system/AdvancedSearchConvert.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/convert/system/AdvancedSearchConvert.ftpl.ejs`),
            {
                projectInfo: projectInfo,
                baseDependence: baseDependence,
                basePackage: basePackage,
                util: util
            }));

        let attachFieldImports: string[] = [];
        attachFieldImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.MultiFileRefPO;`);
        attachFieldImports.push(`import ${projectInfo.basePackage}.auto.pojo.common.AttachmentFieldInfo;`);
        await fs.writeFile(`${autoSourceBasePath}/convert/system/AttachmentFieldInfoConvert.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/convert/system/AttachmentFieldInfoConvert.ftpl.ejs`),
            {
                projectInfo: projectInfo,
                baseDependence: baseDependence,
                basePackage: basePackage,
                attachFieldImports: attachFieldImports,
                util: util
            }));

        let addressFieldImports: string[] = [];
        addressFieldImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.AutoAddressRefPO;`);
        addressFieldImports.push(`import ${projectInfo.basePackage}.auto.pojo.common.AddressFieldInfo;`);
        await fs.writeFile(`${autoSourceBasePath}/convert/system/AddressFieldInfoConvert.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/convert/system/AddressFieldInfoConvert.ftpl.ejs`),
            {
                projectInfo: projectInfo,
                baseDependence: baseDependence,
                basePackage: basePackage,
                addressFieldImports: addressFieldImports,
                util: util
            }));

        await fs.writeFile(`${autoSourceBasePath}/convert/system/package-info.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/convert/system/package-info.ftpl.ejs`),
            {basePackage: basePackage}));

    }
}
