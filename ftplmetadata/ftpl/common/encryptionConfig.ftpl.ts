import {ejs, fs} from '@flydiy/sandbox';
import {MainHandler} from "../../handler.interface";


export function register() {
    return new EncryptionConfigFtpl();
}

export class EncryptionConfigFtpl extends MainHandler {
    private projectInfo: any;
    private numberOfEncry: any;
    private projectCode: any;
    private basePackage: any;

    init(MD: any): void {
        this.projectInfo = MD.projectInfo;
        this.numberOfEncry = MD.numberOfEncry;
        this.projectCode = MD.projectCode;
        this.basePackage = MD.basePackage;
    }

    async action(): Promise<void> {

        const projectInfo = this.projectInfo;
        const count = this.numberOfEncry;

        if (count[0].total > 0) {

            // 代码源文件的基础路径
            const autoSourceBasePath = `${this.projectCode}-auto/src/main/java/${this.basePackage}/auto`;
            // Ejs模版文件基础路径
            const autoEjsBasePath = '{projectCode}-auto/src/main/java/{basePackage}/auto';

            // AesSecurer
            await fs.writeFile(`${autoSourceBasePath}/common/mybatis/type/encrypt/securer/AesSecurer.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/common/mybatis/type/encrypt/securer/AesSecurer.ftpl.ejs`),
                {
                    projectInfo: projectInfo,
                }));

            // RsaSecurer
            await fs.writeFile(`${autoSourceBasePath}/common/mybatis/type/encrypt/securer/RsaSecurer.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/common/mybatis/type/encrypt/securer/RsaSecurer.ftpl.ejs`),
                {
                    projectInfo: projectInfo,
                }));

            // Sm4Securer
            await fs.writeFile(`${autoSourceBasePath}/common/mybatis/type/encrypt/securer/Sm4Securer.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/common/mybatis/type/encrypt/securer/Sm4Securer.ftpl.ejs`),
                {
                    projectInfo: projectInfo,
                }));

            // AesEncryptTypeHandler
            await fs.writeFile(`${autoSourceBasePath}/common/mybatis/type/encrypt/AesEncryptTypeHandler.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/common/mybatis/type/encrypt/AesEncryptTypeHandler.ftpl.ejs`),
                {
                    projectInfo: projectInfo,
                }));

            // RsaEncryptTypeHandler
            await fs.writeFile(`${autoSourceBasePath}/common/mybatis/type/encrypt/RsaEncryptTypeHandler.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/common/mybatis/type/encrypt/RsaEncryptTypeHandler.ftpl.ejs`),
                {
                    projectInfo: projectInfo,
                }));

            // Sm4EncryptTypeHandler
            await fs.writeFile(`${autoSourceBasePath}/common/mybatis/type/encrypt/Sm4EncryptTypeHandler.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/common/mybatis/type/encrypt/Sm4EncryptTypeHandler.ftpl.ejs`),
                {
                    projectInfo: projectInfo,
                }));

            // DataEncryptionProperties
            await fs.writeFile(`${autoSourceBasePath}/common/properties/DataEncryptionProperties.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/common/properties/DataEncryptionProperties.ftpl.ejs`),
                {
                    projectInfo: projectInfo,
                }));
        }
    }
}
