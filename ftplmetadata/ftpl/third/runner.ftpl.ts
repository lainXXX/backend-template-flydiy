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

        let basePackage = projectInfo.basePackage + ".auto.runner";
        if (projectInfo.isThird) {
            // 生成AbstractRunner
            await fs.writeFile(`${autoSourceBasePath}/runner/AbstractRunner.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/runner/AbstractRunner.ftpl.ejs`),
                {
                    basePackage: basePackage,
                    projectInfo: projectInfo,
                    baseDependence: baseDependence,
                    util: util,
                }));

            let baseImports: string[] = [];
            baseImports.push(`import ${projectInfo.basePackage}.auto.dao.DictDataMapper;`);
            baseImports.push(`import ${projectInfo.basePackage}.auto.dao.DictTypeMapper;`);
            baseImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.DictDataPO;`);
            baseImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.DictTypePO;`);
            baseImports.push(`import ${projectInfo.basePackage}.auto.dao.I18nMapper;`);
            baseImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.I18nPO;`);

            // 生成SystemDictInitializer
            await fs.writeFile(`${autoSourceBasePath}/runner/SystemDictInitializer.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/runner/SystemDictInitializer.ftpl.ejs`),
                {
                    basePackage: basePackage,
                    projectInfo: projectInfo,
                    baseDependence: baseDependence,
                    baseImports: baseImports,
                    util: util,
                }));

            // 生成SystemI18nInitializer
            await fs.writeFile(`${autoSourceBasePath}/runner/SystemI18nInitializer.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/runner/SystemI18nInitializer.ftpl.ejs`),
                {
                    basePackage: basePackage,
                    projectInfo: projectInfo,
                    baseDependence: baseDependence,
                    baseImports: baseImports,
                    util: util,
                }));
        }
    }

}
