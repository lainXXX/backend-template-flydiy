import {fs, path, MD, env, ejs, util, _fn} from '@flydiy/sandbox';

export async function main() {
    const apis: any[] = MD.apis;
    const tables = MD.tables;
    const projectInfo = MD.projectInfo;
    const tableRelations = MD.tableRelations;
    const baseDependence = MD.projectInfo.baseDependence;

    // Ejs模版文件基础路径
    const autoEjsBasePath = '{projectCode}-auto/src/main/java/{basePackage}/auto';
    // 代码源文件的基础路径
    const autoSourceBasePath = `${fs.getAlias("projectCode")}-auto/src/main/java/${fs.getAlias("basePackage")}/auto`;
    // XML模版文件基础路径
    const autoXmlBasePath = `${fs.getAlias("projectCode")}-auto/src/main/resources/mapper/auto`;

    for (const table of tables) {
        let allApiMetadata: any[] = [];
        let usedApiMetadata = null;
        let usedDtoApiMetadata = null;
        const className = util.capFirst(table.table.className);
        // 查询通过当前实体模型生成的API接口
        let logicDelI
        if(table.table.logicEnable) {

        }

        for (const apiData of apis) {
            if (apiData.moduleType == 'ENTITY' && apiData.className == className) {
                usedApiMetadata = apiData;
                if (usedApiMetadata == null) {
                    usedApiMetadata = {};
                    usedApiMetadata.apiDefinitionVOList = [];
                } else {
                    allApiMetadata.push(usedApiMetadata);
                }
                continue;
            }
            if (apiData.moduleType == 'DTO') {
                let dtoMeta = _fn.getTableRelation(apiData.className);
                if (dtoMeta != null) {
                    if (dtoMeta.base.className == apiData.className && dtoMeta.base.masterClassName == className) {
                        usedDtoApiMetadata = apiData;
                        if (usedDtoApiMetadata == null) {
                            usedDtoApiMetadata = {};
                            usedDtoApiMetadata.apiDefinitionVOList = [];
                        } else {
                            allApiMetadata.push(apiData);
                        }
                    }
                }
            }
        }

        // 查询当前作为子表的DTO模型
        let usedDtoMetadatas: any[] = [];
        for (const dtoMeta of tableRelations) {
            // 验证是否主表
            if (dtoMeta.base.masterClassName == table.table.className) {
                continue;
            }

            let b = false;
            // 验证是否从表
            for (const dtoDetail of dtoMeta.children) {
                if (dtoDetail.slaveClassName == table.table.className && (dtoDetail.relationType == 'LIST_REF' || dtoDetail.relationType == 'REF_REF')) {
                    b = true;
                }
            }
            if (b) {
                usedDtoMetadatas.push(dtoMeta);
            }
        }

        let masterMetaData = [];
        if (usedApiMetadata != null) {
            if (usedApiMetadata.moduleType == 'ENTITY') {
                //组装生成主实体Mapper/xml所需数据
                for (const apiTemp of apis) {
                    if (apiTemp.moduleType == 'DTO') {
                        apiTemp.apiDefinitions.forEach(def => {
                            let dtoMeta = _fn.getTableRelation(def.base.className);
                            if (dtoMeta.base.masterClassName == className) {
                                masterMetaData.push(def);
                            }
                        })
                    }
                }
            }
        }

        await fs.writeFile(`${autoSourceBasePath}/dao/${className}Mapper.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/dao/Mybatis_EntityMapper.ftpl.ejs`),
            {
                metadata: usedApiMetadata, usedDtoApiMetadata: usedDtoApiMetadata,
                allApiMetadata: allApiMetadata, dtoMetadata: usedDtoMetadatas,
                entityMetadata: table, masterMetaData: masterMetaData,
                projectInfo: projectInfo, className: className,
                baseDependence: baseDependence, util: util, fn: _fn
            }));

        await fs.writeFile(`/${autoXmlBasePath}/${className}Mapper.xml`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/mapper/Mybatis_EntityMapperXml.ftpl.ejs`),
            {
                metadata: usedApiMetadata, usedDtoApiMetadata: usedDtoApiMetadata,
                allApiMetadata: allApiMetadata, dtoMetadata: usedDtoMetadatas,
                entityMetadata: table, masterMetaData: masterMetaData,
                projectInfo: projectInfo, className: className,
                baseDependence: baseDependence, util: util, fn: _fn
            }));

        await fs.writeFile(`${autoSourceBasePath}/dao/AppOperateLogMapper.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/dao/AppOperateLogMapper.ftpl.ejs`),
            {
                metadata: usedApiMetadata, usedDtoApiMetadata: usedDtoApiMetadata,
                allApiMetadata: allApiMetadata, dtoMetadata: usedDtoMetadatas,
                entityMetadata: table, masterMetaData: masterMetaData,
                projectInfo: projectInfo, className: className,
                baseDependence: baseDependence, util: util, fn: _fn
            }));

        await fs.writeFile(`/${autoXmlBasePath}/AppOperateLogMapper.xml`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/mapper/AppOperateLogMapperXml.ftpl.ejs`),
            {
                metadata: usedApiMetadata, usedDtoApiMetadata: usedDtoApiMetadata,
                allApiMetadata: allApiMetadata, dtoMetadata: usedDtoMetadatas,
                entityMetadata: table, masterMetaData: masterMetaData,
                projectInfo: projectInfo, className: className,
                baseDependence: baseDependence, util: util, fn: _fn
            }));


    }
}