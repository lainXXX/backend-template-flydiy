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
        // 代码源文件的基础路径controller包
        const autoSourceControllerBasePath = `${this.in.projectCode}-auto-controller/src/main/java/${this.in.basePackage}/auto`;

        let baseImports: string[] = [];

        let basePackage = projectInfo.basePackage + ".auto.facade";
        if (projectInfo.isThird) {
            // 生成CommonDataApiImpl
            if (projectInfo.isDubbo) {
                baseImports.push(`import ${projectInfo.basePackage}.auto.service.common.CommonRemoteService;`);
                let basePackage = projectInfo.basePackage + ".auto.web.common.impl";
                await fs.writeFile(`${autoSourceControllerBasePath}/web/common/impl/CommonDataApiImpl.java`, await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsBasePath}/facade/CommonDataApiImpl.ftpl.ejs`),
                    {
                        basePackage: basePackage,
                        projectInfo: projectInfo,
                        baseDependence: baseDependence,
                        baseImports: baseImports,
                        util: util,
                    }));
            } else {
                baseImports.push(`import ${projectInfo.basePackage}.auto.service.common.CommonService;`);
                await fs.writeFile(`${autoSourceBasePath}/facade/CommonDataApiImpl.java`, await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsBasePath}/facade/CommonDataApiImpl.ftpl.ejs`),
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

}
