import {fs, MD, ejs, _fn} from '@flydiy/sandbox';


export async function main() {

    const projectInfo = MD.projectInfo;
    const count = MD.numberOfEncry;

    if (count[0].total > 0){

    // 代码源文件的基础路径
    const autoSourceBasePath = `${fs.getAlias("projectCode")}-auto/src/main/java/${fs.getAlias("basePackage")}/auto`;
    // Ejs模版文件基础路径
    const autoEjsBasePath = '{projectCode}-auto/src/main/java/{basePackage}/auto';

    // AesSecurer
    await fs.writeFile(`${autoSourceBasePath}/common/mybatis/type/encrypt/securer/AesSecurer.java`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/common/mybatis/type/encrypt/securer/AesSecurer.ftpl.ejs`),
        {
            projectInfo: projectInfo,
            _fn: _fn
        }));

    // RsaSecurer
    await fs.writeFile(`${autoSourceBasePath}/common/mybatis/type/encrypt/securer/RsaSecurer.java`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/common/mybatis/type/encrypt/securer/RsaSecurer.ftpl.ejs`),
        {
            projectInfo: projectInfo,
            _fn: _fn
        }));

    // AesEncryptTypeHandler
    await fs.writeFile(`${autoSourceBasePath}/common/mybatis/type/encrypt/AesEncryptTypeHandler.java`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/common/mybatis/type/encrypt/AesEncryptTypeHandler.ftpl.ejs`),
        {
            projectInfo: projectInfo,
            _fn: _fn
        }));

    // RsaEncryptTypeHandler
    await fs.writeFile(`${autoSourceBasePath}/common/mybatis/type/encrypt/RsaEncryptTypeHandler.java`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/common/mybatis/type/encrypt/RsaEncryptTypeHandler.ftpl.ejs`),
        {
            projectInfo: projectInfo,
            _fn: _fn
        }));

    // DataEncryptionProperties
    await fs.writeFile(`${autoSourceBasePath}/common/properties/DataEncryptionProperties.java`, await ejs.render(
        await fs.getFtplEjs(`/${autoEjsBasePath}/common/properties/DataEncryptionProperties.ftpl.ejs`),
        {
            projectInfo: projectInfo,
            _fn: _fn
        }));
    }
}
