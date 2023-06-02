import {fs, path, MD, env, ejs, util, _fn} from '@flydiy/sandbox';

export async function main() {
    const projectInfo = MD.projectInfo;
    const tableRelations = MD.tableRelations;
    const baseDependence = MD.projectInfo.baseDependence;

    // 主键id数据类型
    let idType = null;
    // 类名
    let className = null;
    // 主表对应类名
    let masterClassName = null;
    // Ejs模版文件基础路径
    const autoEjsBasePath = '{projectCode}-auto/src/main/java/{basePackage}/auto';
    // Ejs模版文件基础路径api包
    const autoEjsApiBasePath = '{projectCode}-auto-api/src/main/java/{basePackage}/auto';
    // 代码源文件的基础路径
    const autoSourceBasePath = `${fs.getAlias("projectCode")}-auto/src/main/java/${fs.getAlias("basePackage")}/auto`;
    // 代码源文件的基础路径api包
    const autoSourceApiBasePath = `${fs.getAlias("projectCode")}-auto-api/src/main/java/${fs.getAlias("basePackage")}/auto`;

    // XML模版文件基础路径
    const autoXmlBasePath = `${fs.getAlias("projectCode")}-auto/src/main/resources/mapper/auto`;

    if (tableRelations == null || tableRelations.length == 0) {
        return;
    }

    for (const tableRelation of tableRelations) {
        // 获取主键类型
        let masterPrimaryKeyField = _fn.getPrimaryKey(tableRelation.base.masterClassName);
        idType = masterPrimaryKeyField.propertyType;
        className = tableRelation.base.className;
        masterClassName = tableRelation.base.masterClassName;
        // 查询主从表流程字段

        // 屏蔽主从表流程
        // let workFlow = _fn.getBizField(masterClassName, "FLOW_STATUS");
        let workFlow = false;

        let basePackage = projectInfo.basePackage + ".auto.web.master";

        // controller
        let tableRelationControllerImports: string[] = [];
        if (workFlow) {
            tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}StartMasterFlowForm;`);
        }
        tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.service.master.${className}Service;`);
        tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}SaveForm;`);
        tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}UpdateForm;`);
        tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}SaveBatchForm;`);
        tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}UpdateBatchForm;`);
        tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}SaveOrUpdateForm;`);
        tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${className}DeleteByParamQuery;`);
        tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${className}PageListQuery;`);
        tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${className}ListOneQuery;`);
        tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${className}ListQuery;`);
        tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${className}ListCountQuery;`);
        tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}FindByIdsVO;`);
        tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}FindByIdVO;`);
        tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}ListVO;`);
        tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}ListOneVO;`);
        tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}PageListVO;`);
        tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}AdvancePageListVO;`);
        tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}AdvanceListVO;`);
        tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}AdvanceListOneVO;`);
        tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.criteria.${className}AdvancePageListCriteria;`);
        tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.criteria.${className}AdvanceListCriteria;`);
        tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.criteria.${className}AdvanceListOneCriteria;`);
        tableRelationControllerImports.push(`import ${projectInfo.basePackage}.auto.pojo.criteria.${className}AdvanceListCountCriteria;`);

        await fs.writeFile(`${autoSourceBasePath}/web/master/${className}Controller.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/web/master/Table_RelationController.ftpl.ejs`),
            {
                tableRelation: tableRelation,
                projectInfo: projectInfo,
                className: className,
                idType: idType,
                workFlow: workFlow,
                baseDependence: baseDependence,
                basePackage: basePackage,
                tableRelationControllerImports: tableRelationControllerImports,
                util: util
            }));

        // service
        basePackage = projectInfo.basePackage + ".auto.service.master";

        let tableRelationServiceImports: string[] = [];
        if (workFlow) {
            tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}StartMasterFlowForm;`);
        }
        tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.${masterClassName}PO;`);
        tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.dao.${className}Mapper;`);
        tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}SaveForm;`);
        tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}UpdateForm;`);
        tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}SaveBatchForm;`);
        tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}UpdateBatchForm;`);
        tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}SaveOrUpdateForm;`);
        tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}SaveOrUpdateForm.SlaveDeleteIds;`);
        tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${className}DeleteByParamQuery;`);
        tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${className}PageListQuery;`);
        tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${className}ListOneQuery;`);
        tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${className}ListQuery;`);
        tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${className}ListCountQuery;`);
        tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}FindByIdsVO;`);
        tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}FindByIdVO;`);
        tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}ListVO;`);
        tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}ListOneVO;`);
        tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}PageListVO;`);
        tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}AdvancePageListVO;`);
        tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}AdvanceListVO;`);
        tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}AdvanceListOneVO;`);
        tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.criteria.${className}AdvancePageListCriteria;`);
        tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.criteria.${className}AdvanceListCriteria;`);
        tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.criteria.${className}AdvanceListOneCriteria;`);
        tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.criteria.${className}AdvanceListCountCriteria;`);

        await fs.writeFile(`${autoSourceBasePath}/service/master/${className}Service.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/service/master/Table_RelationService.ftpl.ejs`),
            {
                tableRelation: tableRelation,
                projectInfo: projectInfo,
                className: className,
                workFlow: workFlow,
                idType: idType,
                baseDependence: baseDependence,
                basePackage: basePackage,
                tableRelationServiceImports: tableRelationServiceImports,
                util: util
            }));


        let tableRelationRuleServiceImports: string[] = [];
        tableRelationRuleServiceImports.push(`import ${projectInfo.basePackage}.auto.dao.${className}Mapper;`);
        tableRelationRuleServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.rule.${className}RuleQuery;`);
        tableRelationRuleServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.${masterClassName}PO;`);
        tableRelationRuleServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}ListVO;`);
        tableRelationRuleServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}ListOneVO;`);
        tableRelationRuleServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}PageListVO;`);

        await fs.writeFile(`${autoSourceBasePath}/service/master/${className}RuleService.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/service/master/Table_RelationRuleService.ftpl.ejs`),
            {
                tableRelation: tableRelation,
                projectInfo: projectInfo,
                className: className,
                idType: idType,
                baseDependence: baseDependence,
                basePackage: basePackage,
                tableRelationRuleServiceImports: tableRelationRuleServiceImports,
                util: util
            }));

        // serviceImpl
        basePackage = projectInfo.basePackage + ".auto.service.master.impl";

        tableRelationServiceImports.push('import cn.flydiy.cloud.plugin.flowcenter.constant.ProcessStatusEnum;');
        tableRelationServiceImports.push('import cn.flydiy.cloud.plugin.flowcenter.feign.FlowCenterFeignClient;');
        tableRelationServiceImports.push('import cn.flydiy.cloud.plugin.flowcenter.pojo.vo.ProcessHandlerParamsVo;');
        tableRelationServiceImports.push('import cn.flydiy.cloud.plugin.flowcenter.pojo.vo.ProcessOperationVO;');
        tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.util.DataCheckUtil;`);
        tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.util.DataCheckUtil.Pair;`);
        tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.util.${className}SearchUtil;`);
        tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.util.MasterRefUtil;`);
        tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.service.master.${className}Service;`);
        tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.plugin.master.*;`);
        tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.convert.master.*;`);

        let importName = null;
        let childrens = tableRelation.children;
        childrens.forEach(children => {
            if (importName === children.slaveClassName) {
                return true;
            }
            tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.dao.${util.capFirst(children.slaveClassName)}Mapper;`);
            tableRelationServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.${util.capFirst(children.slaveClassName)}PO;`);
            importName = children.slaveClassName
        });

        await fs.writeFile(`${autoSourceBasePath}/service/master/impl/${className}ServiceImpl.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/service/master/impl/Table_RelationServiceImpl.ftpl.ejs`),
            {
                tableRelation: tableRelation,
                projectInfo: projectInfo,
                className: className,
                workFlow: workFlow,
                idType: idType,
                baseDependence: baseDependence,
                basePackage: basePackage,
                tableRelationServiceImports: tableRelationServiceImports,
                util: util,
                fn: _fn
            }));

        tableRelationRuleServiceImports.push(`import ${projectInfo.basePackage}.auto.util.MasterRefUtil;`);
        tableRelationRuleServiceImports.push(`import ${projectInfo.basePackage}.auto.util.${className}SearchUtil;`);
        tableRelationRuleServiceImports.push(`import ${projectInfo.basePackage}.auto.service.master.${className}RuleService;`);
        tableRelationRuleServiceImports.push(`import ${projectInfo.basePackage}.auto.plugin.master.*;`);
        tableRelationRuleServiceImports.push(`import ${projectInfo.basePackage}.auto.convert.master.*;`);

        importName = null;
        childrens = tableRelation.children;
        childrens.forEach(children => {
            if (importName === children.slaveClassName) {
                return true;
            }
            tableRelationRuleServiceImports.push(`import ${projectInfo.basePackage}.auto.dao.${util.capFirst(children.slaveClassName)}Mapper;`);
            tableRelationRuleServiceImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.${util.capFirst(children.slaveClassName)}PO;`);
            importName = children.slaveClassName
        });

        await fs.writeFile(`${autoSourceBasePath}/service/master/impl/${className}RuleServiceImpl.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/service/master/impl/Table_RelationRuleServiceImpl.ftpl.ejs`),
            {
                tableRelation: tableRelation,
                projectInfo: projectInfo,
                className: className,
                idType: idType,
                baseDependence: baseDependence,
                basePackage: basePackage,
                tableRelationRuleServiceImports: tableRelationRuleServiceImports,
                util: util,
                fn: _fn
            }));

        // plugin
        basePackage = projectInfo.basePackage + ".auto.plugin.master";

        let tableRelationPluginImports: string[] = [];
        if (workFlow) {
            tableRelationPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}StartMasterFlowForm;`);
        }
        tableRelationPluginImports.push(`import ${projectInfo.basePackage}.auto.plugin.basics.${masterClassName}Plugin;`);
        tableRelationPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}SaveForm;`);
        tableRelationPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}UpdateForm;`);
        tableRelationPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}SaveBatchForm;`);
        tableRelationPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}UpdateBatchForm;`);
        tableRelationPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}SaveOrUpdateForm;`);
        tableRelationPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${className}DeleteByParamQuery;`);
        tableRelationPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${className}PageListQuery;`);
        tableRelationPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${className}ListOneQuery;`);
        tableRelationPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${className}ListQuery;`);
        tableRelationPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${className}ListCountQuery;`);
        tableRelationPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}FindByIdsVO;`);
        tableRelationPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}FindByIdVO;`);
        tableRelationPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}ListVO;`);
        tableRelationPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}ListOneVO;`);
        tableRelationPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}PageListVO;`);
        tableRelationPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}AdvancePageListVO;`);
        tableRelationPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}AdvanceListVO;`);
        tableRelationPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}AdvanceListOneVO;`);
        tableRelationPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.criteria.${className}AdvancePageListCriteria;`);
        tableRelationPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.criteria.${className}AdvanceListCriteria;`);
        tableRelationPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.criteria.${className}AdvanceListOneCriteria;`);
        tableRelationPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.criteria.${className}AdvanceListCountCriteria;`);
        tableRelationPluginImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.rule.${className}RuleQuery;`);

        await fs.writeFile(`${autoSourceBasePath}/plugin/master/${className}Plugin.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/plugin/master/Table_RelationPlugin.ftpl.ejs`),
            {
                tableRelation: tableRelation,
                projectInfo: projectInfo,
                className: className,
                idType: idType,
                workFlow: workFlow,
                baseDependence: baseDependence,
                basePackage: basePackage,
                tableRelationPluginImports: tableRelationPluginImports,
                masterClassName: masterClassName,
                util: util,
                fn: _fn
            }));

        // convert
        basePackage = projectInfo.basePackage + ".auto.convert.master";

        let tableRelationConvertImports: string[] = [];
        tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.*;`);
        tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.*;`);
        tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.*;`);
        tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.rule.*;`);
        tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.rule.*;`);
        tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}SaveForm;`);
        tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.FindSequenceRuleQuery;`);
        tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.util.SequenceRuleUtil;`);

        tableRelation.children.forEach(children => {
            if (children.relationType == 'LIST_REF' || children.relationType == 'REF_REF') {
                tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}SaveForm.${className}Save${util.capFirst(children.slaveClassName)}Form;`);
            }
        })
        tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}UpdateForm;`);
        tableRelation.children.forEach(children => {
            if (children.relationType == 'LIST_REF' || children.relationType == 'REF_REF') {
                tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}UpdateForm.${className}Update${util.capFirst(children.slaveClassName)}Form;`);
            }
        })
        tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}SaveBatchForm;`);
        tableRelation.children.forEach(children => {
            if (children.relationType == 'LIST_REF' || children.relationType == 'REF_REF') {
                tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}SaveBatchForm.${className}SaveBatch${util.capFirst(children.slaveClassName)}Form;`);
            }
        })
        tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}UpdateBatchForm;`);
        tableRelation.children.forEach(children => {
            if (children.relationType == 'LIST_REF' || children.relationType == 'REF_REF') {
                tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}UpdateBatchForm.${className}UpdateBatch${util.capFirst(children.slaveClassName)}Form;`);
            }
        })
        tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}SaveOrUpdateForm;`);
        tableRelation.children.forEach(children => {
            if (children.relationType == 'LIST_REF' || children.relationType == 'REF_REF') {
                tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}SaveOrUpdateForm.${className}SaveOrUpdate${util.capFirst(children.slaveClassName)}Form;`);
            }
        })
        if (workFlow) {
            tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}StartMasterFlowForm;`);
            tableRelation.children.forEach(children => {
                if (children.relationType == 'LIST_REF' || children.relationType == 'REF_REF') {
                    tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.master.${className}StartMasterFlowForm.${className}StartMasterFlow${util.capFirst(children.slaveClassName)}Form;`);
                }
            })
        }
        tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}FindByIdsVO;`);
        tableRelation.children.forEach(children => {
            tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}FindByIdsVO.${className}FindByIds${util.capFirst(children.slaveClassName)}VO;`);
        })
        tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}FindByIdVO;`);
        tableRelation.children.forEach(children => {
            tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}FindByIdVO.${className}FindById${util.capFirst(children.slaveClassName)}VO;`);
        })
        tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}ListVO;`);
        tableRelation.children.forEach(children => {
            tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}ListVO.${className}List${util.capFirst(children.slaveClassName)}VO;`);
        })
        tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}ListOneVO;`);
        tableRelation.children.forEach(children => {
            tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}ListOneVO.${className}ListOne${util.capFirst(children.slaveClassName)}VO;`);
        })
        tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}PageListVO;`);
        tableRelation.children.forEach(children => {
            tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}PageListVO.${className}PageList${util.capFirst(children.slaveClassName)}VO;`);
        })
        tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}AdvancePageListVO;`);
        tableRelation.children.forEach(children => {
            tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}AdvancePageListVO.${className}AdvancePageList${util.capFirst(children.slaveClassName)}VO;`);
        })
        tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}AdvanceListVO;`);
        tableRelation.children.forEach(children => {
            tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}AdvanceListVO.${className}AdvanceList${util.capFirst(children.slaveClassName)}VO;`);
        })
        tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}AdvanceListOneVO;`);
        tableRelation.children.forEach(children => {
            tableRelationConvertImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.master.${className}AdvanceListOneVO.${className}AdvanceListOne${util.capFirst(children.slaveClassName)}VO;`);
        })
        await fs.writeFile(`${autoSourceBasePath}/convert/master/${className}Convert.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/convert/master/Table_RelationConvert.ftpl.ejs`),
            {
                tableRelation: tableRelation,
                projectInfo: projectInfo,
                className: className,
                idType: idType,
                workFlow: workFlow,
                baseDependence: baseDependence,
                basePackage: basePackage,
                tableRelationConvertImports: tableRelationConvertImports,
                util: util,
                fn: _fn,
                fs: fs
            }));

        // util
        basePackage = projectInfo.basePackage + ".auto.util";

        let tableRelationUtilImports: string[] = [];
        tableRelationUtilImports.push(`import ${projectInfo.basePackage}.auto.enums.SearchType;`);

        tableRelationUtilImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.rule.${util.capFirst(masterClassName)}MasterRuleQuery;`);
        tableRelationUtilImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${className}Query;`);
        tableRelationUtilImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.${util.capFirst(masterClassName)}PO;`);
        tableRelationUtilImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.rule.${util.capFirst(masterClassName)}RuleQuery;`);

        const children = tableRelation.children;
        if (children != null && children.length > 0) {
            children.forEach(child => {
                tableRelationUtilImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.${util.capFirst(child.slaveClassName)}PO;`);
                tableRelationUtilImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.rule.${util.capFirst(child.slaveClassName)}RuleQuery;`);
                tableRelationUtilImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${className}Query.${util.capFirst(className)}${util.capFirst(child.slaveClassName)}Query;`);
            })
        }

        let utilClassName = className + 'SearchUtil';
        await fs.writeFile(`${autoSourceBasePath}/util/${utilClassName}.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/util/Table_RelationSearchUtil.ftpl.ejs`),
            {
                tableRelation: tableRelation,
                projectInfo: projectInfo,
                utilClassName: utilClassName,
                className: className,
                idType: idType,
                baseDependence: baseDependence,
                basePackage: basePackage,
                tableRelationUtilImports: tableRelationUtilImports,
                util: util,
                fn: _fn
            }));

        // dao
        basePackage = projectInfo.basePackage + ".auto.dao";

        let tableRelationDaoImports: string[] = [];

        tableRelationDaoImports.push(`import ${projectInfo.basePackage}.auto.pojo.po.${masterClassName}PO;`);

        await fs.writeFile(`${autoSourceBasePath}/dao/${className}Mapper.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/dao/Table_RelationMapper.ftpl.ejs`),
            {
                tableRelation: tableRelation,
                projectInfo: projectInfo,
                className: className,
                idType: idType,
                baseDependence: baseDependence,
                basePackage: basePackage,
                tableRelationDaoImports: tableRelationDaoImports,
                util: util,
                fn: _fn
            }));

        // xml
        let namespace = `${projectInfo.basePackage}.auto.dao.${className}Mapper`;
        let resultType = `${projectInfo.basePackage}.auto.pojo.po.${masterClassName}PO`;
        await fs.writeFile(`/${autoXmlBasePath}/${className}Mapper.xml`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsBasePath}/mapper/Table_RelationMapperXml.ftpl.ejs`),
            {
                tableRelation: tableRelation,
                projectInfo: projectInfo,
                className: className,
                idType: idType,
                baseDependence: baseDependence,
                namespace: namespace,
                resultType: resultType,
                util: util,
                fn: _fn
            }));

//---------------------------------------------------------pojo-----------------------------------------------------------------------------

        // form
        basePackage = projectInfo.basePackage + ".auto.pojo.form.master";
        let pojoCommonImports: string[] = [];
        pojoCommonImports.push(`import ${projectInfo.basePackage}.auto.enums.*;`);

        let saveClassName = className + 'Save';
        await fs.writeFile(`${autoSourceApiBasePath}/pojo/form/master/${saveClassName}Form.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/form/master/Table_RelationForm.ftpl.ejs`),
                {
                    tableRelation: tableRelation,
                    projectInfo: projectInfo,
                    className: saveClassName,
                    idType: idType,
                    masterPrimaryKeyField: masterPrimaryKeyField,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    pojoCommonImports: pojoCommonImports,
                    util: util,
                    fn: _fn
                }));

        let udateClassName = className + 'Update';
        await fs.writeFile(`${autoSourceApiBasePath}/pojo/form/master/${udateClassName}Form.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/form/master/Table_RelationForm.ftpl.ejs`),
                {
                    tableRelation: tableRelation,
                    projectInfo: projectInfo,
                    className: udateClassName,
                    idType: idType,
                    masterPrimaryKeyField: masterPrimaryKeyField,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    pojoCommonImports: pojoCommonImports,
                    util: util,
                    fn: _fn
                }));

        let saveBatchClassName = className + 'SaveBatch';
        await fs.writeFile(`${autoSourceApiBasePath}/pojo/form/master/${saveBatchClassName}Form.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/form/master/Table_RelationForm.ftpl.ejs`),
                {
                    tableRelation: tableRelation,
                    projectInfo: projectInfo,
                    className: saveBatchClassName,
                    idType: idType,
                    masterPrimaryKeyField: masterPrimaryKeyField,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    pojoCommonImports: pojoCommonImports,
                    util: util,
                    fn: _fn
                }));

        let updateBatchClassName = className + 'UpdateBatch';
        await fs.writeFile(`${autoSourceApiBasePath}/pojo/form/master/${updateBatchClassName}Form.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/form/master/Table_RelationForm.ftpl.ejs`),
                {
                    tableRelation: tableRelation,
                    projectInfo: projectInfo,
                    className: updateBatchClassName,
                    idType: idType,
                    masterPrimaryKeyField: masterPrimaryKeyField,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    pojoCommonImports: pojoCommonImports,
                    util: util,
                    fn: _fn
                }));

        let saveOrUpdateClassName = className + 'SaveOrUpdate';
        await fs.writeFile(`${autoSourceApiBasePath}/pojo/form/master/${saveOrUpdateClassName}Form.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/form/master/Table_RelationForm.ftpl.ejs`),
                {
                    tableRelation: tableRelation,
                    projectInfo: projectInfo,
                    className: saveOrUpdateClassName,
                    idType: idType,
                    masterPrimaryKeyField: masterPrimaryKeyField,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    pojoCommonImports: pojoCommonImports,
                    util: util,
                    fn: _fn
                }));

        if (workFlow) {
            let startFlowClassName = className + 'StartMasterFlow';
            await fs.writeFile(`${autoSourceApiBasePath}/pojo/form/master/${startFlowClassName}Form.java`,
                await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/form/master/Table_RelationForm.ftpl.ejs`),
                    {
                        tableRelation: tableRelation,
                        projectInfo: projectInfo,
                        className: startFlowClassName,
                        idType: idType,
                        masterPrimaryKeyField: masterPrimaryKeyField,
                        startFlow: true,
                        baseDependence: baseDependence,
                        basePackage: basePackage,
                        util: util,
                        fn: _fn
                    }));
        }

        // query
        basePackage = projectInfo.basePackage + ".auto.pojo.query.master";

        let relationQueryImports: string[] = [];
        relationQueryImports.push(`import ${projectInfo.basePackage}.auto.enums.*;`);
        let masterQueryName = className;
        await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/master/${masterQueryName}Query.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/master/Table_RelationQuery.ftpl.ejs`),
                {
                    tableRelation: tableRelation,
                    projectInfo: projectInfo,
                    className: masterQueryName,
                    idType: idType,
                    masterPrimaryKeyField: masterPrimaryKeyField,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    relationQueryImports: relationQueryImports,
                    util: util,
                    fn: _fn
                }));

        let apiQueryImports: string[] = [];
        apiQueryImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.master.${masterQueryName}Query;`);

        let deleteByParamClassName = className + 'DeleteByParam';
        await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/master/${deleteByParamClassName}Query.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/master/Table_RelationApiTypeQuery.ftpl.ejs`),
                {
                    tableRelation: tableRelation,
                    projectInfo: projectInfo,
                    className: deleteByParamClassName,
                    masterQueryName: masterQueryName,
                    idType: idType,
                    masterPrimaryKeyField: masterPrimaryKeyField,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    apiQueryImports: apiQueryImports,
                    util: util,
                    fn: _fn
                }));

        let pageListClassName = className + 'PageList';
        await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/master/${pageListClassName}Query.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/master/Table_RelationApiTypeQuery.ftpl.ejs`),
                {
                    tableRelation: tableRelation,
                    projectInfo: projectInfo,
                    className: pageListClassName,
                    masterQueryName: masterQueryName,
                    idType: idType,
                    masterPrimaryKeyField: masterPrimaryKeyField,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    apiQueryImports: apiQueryImports,
                    util: util,
                    fn: _fn
                }));

        let listOneClassName = className + 'ListOne';
        await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/master/${listOneClassName}Query.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/master/Table_RelationApiTypeQuery.ftpl.ejs`),
                {
                    tableRelation: tableRelation,
                    projectInfo: projectInfo,
                    className: listOneClassName,
                    masterQueryName: masterQueryName,
                    idType: idType,
                    masterPrimaryKeyField: masterPrimaryKeyField,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    apiQueryImports: apiQueryImports,
                    util: util,
                    fn: _fn
                }));

        let listClassName = className + 'List';
        await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/master/${listClassName}Query.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/master/Table_RelationApiTypeQuery.ftpl.ejs`),
                {
                    tableRelation: tableRelation,
                    projectInfo: projectInfo,
                    className: listClassName,
                    masterQueryName: masterQueryName,
                    idType: idType,
                    masterPrimaryKeyField: masterPrimaryKeyField,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    apiQueryImports: apiQueryImports,
                    util: util,
                    fn: _fn
                }));

        let listCountClassName = className + 'ListCount';
        await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/master/${listCountClassName}Query.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/master/Table_RelationApiTypeQuery.ftpl.ejs`),
                {
                    tableRelation: tableRelation,
                    projectInfo: projectInfo,
                    className: listCountClassName,
                    masterQueryName: masterQueryName,
                    idType: idType,
                    masterPrimaryKeyField: masterPrimaryKeyField,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    apiQueryImports: apiQueryImports,
                    util: util,
                    fn: _fn
                }));

        // ruleQuery
        basePackage = projectInfo.basePackage + ".auto.pojo.query.master.rule";
        let ruleQueryImports: string[] = [];
        ruleQueryImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.rule.${tableRelation.base.masterClassName}RuleQuery;`);

        if (tableRelation.children != null && tableRelation.children.length > 0) {
            tableRelation.children.forEach(child => {
                if (child.isSelfRef === 0) {
                    ruleQueryImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.basics.rule.${util.capFirst(child.slaveClassName)}RuleQuery;`);
                }
            })
        }
        let ruleQueryClassName = className + 'RuleQuery';
        await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/master/rule/${ruleQueryClassName}.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/master/rule/Table_RelationRuleQuery.ftpl.ejs`),
                {
                    tableRelation: tableRelation,
                    projectInfo: projectInfo,
                    className: ruleQueryClassName,
                    idType: idType,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    ruleQueryImports: ruleQueryImports,
                    util: util,
                    fn: _fn
                }));

        basePackage = projectInfo.basePackage + ".auto.pojo.criteria";

        let advanceQueryImports: string[] = [];
        advanceQueryImports.push(`import ${projectInfo.basePackage}.auto.enums.*;`);
        let advancePageListClassName = className + 'AdvancePageListCriteria';
        await fs.writeFile(`${autoSourceApiBasePath}/pojo/criteria/${advancePageListClassName}.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/master/Table_Relation_AdvanceQuery.ftpl.ejs`),
                {
                    tableRelation: tableRelation,
                    projectInfo: projectInfo,
                    className: advancePageListClassName,
                    idType: idType,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    advanceQueryImports:  advanceQueryImports,
                    util: util,
                    fn: _fn
                }));

        let advanceListClassName = className + 'AdvanceListCriteria';
        await fs.writeFile(`${autoSourceApiBasePath}/pojo/criteria/${advanceListClassName}.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/master/Table_Relation_AdvanceQuery.ftpl.ejs`),
                {
                    tableRelation: tableRelation,
                    projectInfo: projectInfo,
                    className: advanceListClassName,
                    idType: idType,
                    baseDependence: baseDependence,
                    advanceQueryImports:  advanceQueryImports,
                    basePackage: basePackage,
                    util: util,
                    fn: _fn
                }));

        let advanceListOneClassName = className + 'AdvanceListOneCriteria';
        await fs.writeFile(`${autoSourceApiBasePath}/pojo/criteria/${advanceListOneClassName}.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/master/Table_Relation_AdvanceQuery.ftpl.ejs`),
                {
                    tableRelation: tableRelation,
                    projectInfo: projectInfo,
                    className: advanceListOneClassName,
                    idType: idType,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    advanceQueryImports:  advanceQueryImports,
                    util: util,
                    fn: _fn
                }));

        let advanceListCountClassName = className + 'AdvanceListCountCriteria';
        await fs.writeFile(`${autoSourceApiBasePath}/pojo/criteria/${advanceListCountClassName}.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/master/Table_Relation_AdvanceQuery.ftpl.ejs`),
                {
                    tableRelation: tableRelation,
                    projectInfo: projectInfo,
                    className: advanceListCountClassName,
                    idType: idType,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    advanceQueryImports:  advanceQueryImports,
                    util: util,
                    fn: _fn
                }));


        // vo
        basePackage = projectInfo.basePackage + ".auto.pojo.vo.master";
        let tableRelationVOImports: string[] = [];
        tableRelationVOImports.push(`import ${projectInfo.basePackage}.auto.annotation.TranslateField;`);
        tableRelationVOImports.push(`import ${projectInfo.basePackage}.auto.enums.*;`);

        let findByIdsClassName = className + 'FindByIds';
        await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/master/${findByIdsClassName}VO.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/master/Table_RelationVO.ftpl.ejs`),
                {
                    tableRelation: tableRelation,
                    projectInfo: projectInfo,
                    className: findByIdsClassName,
                    idType: idType,
                    masterPrimaryKeyField: masterPrimaryKeyField,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    tableRelationVOImports: tableRelationVOImports,
                    util: util,
                    fn: _fn
                }));

        let findByIdClassName = className + 'FindById';
        await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/master/${findByIdClassName}VO.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/master/Table_RelationVO.ftpl.ejs`),
                {
                    tableRelation: tableRelation,
                    projectInfo: projectInfo,
                    className: findByIdClassName,
                    idType: idType,
                    masterPrimaryKeyField: masterPrimaryKeyField,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    tableRelationVOImports: tableRelationVOImports,
                    util: util,
                    fn: _fn
                }));

        let listClassNameVO = className + 'List';
        await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/master/${listClassNameVO}VO.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/master/Table_RelationVO.ftpl.ejs`),
                {
                    tableRelation: tableRelation,
                    projectInfo: projectInfo,
                    className: listClassNameVO,
                    idType: idType,
                    masterPrimaryKeyField: masterPrimaryKeyField,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    tableRelationVOImports: tableRelationVOImports,
                    util: util,
                    fn: _fn
                }));

        let listOneClassNameVO = className + 'ListOne';
        await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/master/${listOneClassNameVO}VO.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/master/Table_RelationVO.ftpl.ejs`),
                {
                    tableRelation: tableRelation,
                    projectInfo: projectInfo,
                    className: listOneClassNameVO,
                    idType: idType,
                    masterPrimaryKeyField: masterPrimaryKeyField,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    tableRelationVOImports: tableRelationVOImports,
                    util: util,
                    fn: _fn
                }));

        let pageListClassNameVO = className + 'PageList';
        await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/master/${pageListClassNameVO}VO.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/master/Table_RelationVO.ftpl.ejs`),
                {
                    tableRelation: tableRelation,
                    projectInfo: projectInfo,
                    className: pageListClassNameVO,
                    idType: idType,
                    masterPrimaryKeyField: masterPrimaryKeyField,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    tableRelationVOImports: tableRelationVOImports,
                    util: util,
                    fn: _fn
                }));

        let advancePageListClassNameVO = className + 'AdvancePageList';
        await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/master/${advancePageListClassNameVO}VO.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/master/Table_RelationVO.ftpl.ejs`),
                {
                    tableRelation: tableRelation,
                    projectInfo: projectInfo,
                    className: advancePageListClassNameVO,
                    idType: idType,
                    masterPrimaryKeyField: masterPrimaryKeyField,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    tableRelationVOImports: tableRelationVOImports,
                    util: util,
                    fn: _fn
                }));

        let advanceListClassNameVO = className + 'AdvanceList';
        await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/master/${advanceListClassNameVO}VO.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/master/Table_RelationVO.ftpl.ejs`),
                {
                    tableRelation: tableRelation,
                    projectInfo: projectInfo,
                    className: advanceListClassNameVO,
                    idType: idType,
                    masterPrimaryKeyField: masterPrimaryKeyField,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    tableRelationVOImports: tableRelationVOImports,
                    util: util,
                    fn: _fn
                }));

        let advanceListOneClassNameVO = className + 'AdvanceListOne';
        await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/master/${advanceListOneClassNameVO}VO.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/master/Table_RelationVO.ftpl.ejs`),
                {
                    tableRelation: tableRelation,
                    projectInfo: projectInfo,
                    className: advanceListOneClassNameVO,
                    idType: idType,
                    masterPrimaryKeyField: masterPrimaryKeyField,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    tableRelationVOImports: tableRelationVOImports,
                    util: util,
                    fn: _fn
                }));
    }
}
