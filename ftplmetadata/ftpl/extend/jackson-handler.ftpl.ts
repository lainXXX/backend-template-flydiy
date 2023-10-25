import {ejs, fs, util} from '@flydiy/sandbox';
import {MainHandler} from "../../handler.interface";

export function register() {
    return new JacksonHandlerFtpl();
}

export class JacksonHandlerFtpl extends MainHandler {
    private projectInfo: any;
    private baseDependence: any;
    private projectCode: any;
    private basePackage: any;
    init(MD: any): void {
        this.projectInfo = MD.projectInfo;
        this.baseDependence = MD.projectInfo.baseDependence;
        this.projectCode = MD.projectCode;
        this.basePackage = MD.basePackage;
    }
    async action(): Promise<void> {

    const projectInfo = this.projectInfo;
    const baseDependence = this.baseDependence;
    const templateCode = projectInfo.templateCode;

    let basePackage = projectInfo.basePackage + ".auto.extend.web";
    // Ejs模版文件基础路径
    const autoEjsBasePath = '{projectCode}-auto/src/main/java/{basePackage}/auto';
    // 代码源文件的基础路径
    const autoSourceBasePath = `${this.projectCode}-auto/src/main/java/${this.basePackage}/auto`;

    await fs.writeFile(`${autoSourceBasePath}/extend/web/package-info.java`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/extend/web/package-info.ftpl.ejs`),
        {
            basePackage: basePackage
        }));


    basePackage = projectInfo.basePackage + ".auto.extend.web.jackson";

    let auditorRefHandlerImports: string[] = [];

    auditorRefHandlerImports.push(`import ${projectInfo.basePackage}.auto.service.system.KernelUserApiService;`);

    if (templateCode === 'server-runtime') {

        auditorRefHandlerImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.EmpByUserNamesQuery;`);
        auditorRefHandlerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.EmpUserListVO;`);

    } else {

        auditorRefHandlerImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.KernelByUserNamesQuery;`);
        auditorRefHandlerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.KernelUserVO;`);

    }

    await fs.writeFile(`${autoSourceBasePath}/extend/web/jackson/AuditorRenderToRefHandlerImpl.java`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/extend/web/jackson/AuditorRenderToRefHandlerImpl.ftpl.ejs`),
        {
            templateCode: templateCode,
            baseDependence: baseDependence,
            basePackage: basePackage,
            auditorRefHandlerImports: auditorRefHandlerImports,
            util: util,
        }));
}
}
