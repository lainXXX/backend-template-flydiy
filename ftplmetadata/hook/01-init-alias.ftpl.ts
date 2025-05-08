import {fs} from '@flydiy/sandbox';
import {MainHandler} from "../handler.interface";

export function register() {
    return new InitAlias();
}


export class InitAlias extends MainHandler {


    in: {
        projectType: string,
        basePackage: string,
        databaseType: string,
        packageType: string,
        moduleName: string,
        versionName: string,
        modelVersionType: string,
        isDubbo: boolean,
    }

    out = {
        projectCode: undefined,
        basePackage: undefined,
    };

    init(MD: any) {
        this.in = {
            projectType: MD.projectInfo.projectType as string,
            basePackage: MD.projectInfo.basePackage as string,
            databaseType: MD.projectInfo.databaseType as string,
            packageType: MD.projectInfo.packageType as string,
            moduleName: MD.projectInfo.moduleName as string,
            versionName: MD.projectInfo.baseDependence.name as string,
            modelVersionType: MD.projectInfo.modelVersionType as string,
            isDubbo: MD.projectInfo.isDubbo as boolean,
        }
    }

    async action() {

        const projectType: string = this.in.projectType;
        const databaseType: string = this.in.databaseType;
        const packageType: string = this.in.packageType;
        const moduleName: string = this.in.moduleName;
        const versionName: string = this.in.versionName;
        const modelVersionType: string = this.in.modelVersionType;
        const isDubbo: boolean = this.in.isDubbo;


        if (projectType == 'gradle') {
            fs.addAlias('gradle', 'true');
        } else {
            fs.addAlias('maven', 'true');
        }
        if (packageType == 'jar' && projectType == 'maven') {
            fs.addAlias('jar', 'true');
        }

        if (modelVersionType != "OLD") {
            fs.addAlias("new", 'true')
        }

        if (versionName == 'server-gcommon-admin') {
            if (databaseType == 'ORACLE') {
                fs.addAlias('oracle', 'true');
            } else if (databaseType == 'MYSQL') {
                fs.addAlias('mysql', 'true');
            } else if (databaseType == 'SQLSERVER') {
                fs.addAlias('sqlserver', 'true');
            }
        }

        if (isDubbo) {
            fs.addAlias('dubbo', 'true');
        }

        const basePackage = this.in.basePackage.replace(/[.]/g, '/');
        fs.addAlias('basePackage', basePackage);
        this.out.basePackage = basePackage;

        fs.addAlias('projectCode', moduleName);
        this.out.projectCode = moduleName;
    }

}
