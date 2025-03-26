import {ejs, fs, util} from '@flydiy/sandbox';
import {MainHandler} from "../../handler.interface";
import {FN} from "../../function/util/fn.util";
import {Model_Field_8_0} from "../../hook/entity/8.0/model-8.0";

export function register() {
    return new SystemPojoFtpl();
}

export class SystemPojoFtpl extends MainHandler {


    in: {
        projectInfo: any,
        baseDependence: any,
        tables: any,
        projectCode: any,
        basePackage: any,
    }

    fn: {
        getPrimaryKey: any,
        getColumn: any,
        getDatabaseSplitChar: any,
    }

    init(MD: any) {
        this.in = {
            projectInfo: MD.projectInfo,
            baseDependence: MD.projectInfo.baseDependence,
            tables: MD.tables,
            projectCode: MD.projectCode,
            basePackage: MD.basePackage,
        }

        this.fn = {
            getPrimaryKey: (code: any) => FN.getPrimaryKey_V8(this.in.tables, code),
            getColumn: (field: Model_Field_8_0) => FN.getColumn(MD.projectInfo, field),
            getDatabaseSplitChar: ()  => FN.getDatabaseSplitChar(MD.projectInfo.databaseType),
        }
    }

    async action() {
        const projectInfo = this.in.projectInfo;
        const tables = this.in.tables;
        const baseDependence = this.in.baseDependence;

        let basePackage = projectInfo.basePackage + ".auto.pojo.po";

        // Ejs模版文件基础路径
        const autoEjsBasePath = '{projectCode}-auto/src/main/java/{basePackage}/auto';
        // Ejs模版文件基础路径api包
        const autoEjsApiBasePath = '{projectCode}-auto-api/src/main/java/{basePackage}/auto';
        // 代码源文件的基础路径
        const autoSourceBasePath = `${this.in.projectCode}-auto/src/main/java/${this.in.basePackage}/auto`;
        // 代码源文件的基础路径api包
        const autoSourceApiBasePath = `${this.in.projectCode}-auto-api/src/main/java/${this.in.basePackage}/auto`;

        // operate log po
        await fs.writeFile(`${autoSourceBasePath}/pojo/po/AppOperateLogPO.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/pojo/po/AppOperateLogPO.ftpl.ejs`),
                {
                    projectInfo: projectInfo,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    util: util,
                    fn: this.fn
                }));

        // sequence rule
        await fs.writeFile(`${autoSourceBasePath}/pojo/po/AppSequenceInfoPO.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/pojo/po/AppSequenceInfoPO.ftpl.ejs`),
                {
                    projectInfo: projectInfo,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    util: util,
                    fn: this.fn
                }));

        // user multi
        await fs.writeFile(`${autoSourceBasePath}/pojo/po/MultiUserRefPO.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/pojo/po/UserDeptMultiplePO.ftpl.ejs`),
                {
                    projectInfo: projectInfo,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    className: "MultiUserRefPO",
                    tableName: "t_multi_user_ref",
                    tableComment: "人员多选表",
                    fieldName: "userId",
                    fieldComment: "用户ID",
                    tableField: "user_id",
                    util: util,
                    fn: this.fn
                }));

        // dept multi
        await fs.writeFile(`${autoSourceBasePath}/pojo/po/MultiDeptRefPO.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/pojo/po/UserDeptMultiplePO.ftpl.ejs`),
                {
                    projectInfo: projectInfo,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    className: "MultiDeptRefPO",
                    tableName: "t_multi_dept_ref",
                    tableComment: "部门多选表",
                    fieldName: "deptId",
                    fieldComment: "部门ID",
                    tableField: "dept_id",
                    util: util,
                    fn: this.fn
                }));

        // attachment field
        await fs.writeFile(`${autoSourceBasePath}/pojo/po/MultiFileRefPO.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/pojo/po/MultiFileRefPO.ftpl.ejs`),
                {
                    projectInfo: projectInfo,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    util: util,
                    fn: this.fn
                }));

        // address field
        await fs.writeFile(`${autoSourceBasePath}/pojo/po/AutoAddressRefPO.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/pojo/po/AutoAddressRefPO.ftpl.ejs`),
                {
                    projectInfo: projectInfo,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    util: util,
                    fn: this.fn
                }));

        // dept multi
        await fs.writeFile(`${autoSourceBasePath}/pojo/po/MultiOptionRefPO.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/pojo/po/OptionsMultiplePO.ftpl.ejs`),
                {
                    projectInfo: projectInfo,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    className: "MultiOptionRefPO",
                    tableName: "t_multi_option_ref",
                    tableComment: "选项多选表",
                    util: util,
                    fn: this.fn
                }));

        if (projectInfo.isSyncDict || projectInfo.isThird) {
            // dict type
            if (projectInfo.templateCode !== 'server-runtime' || projectInfo.isThird) {
                await fs.writeFile(`${autoSourceBasePath}/pojo/po/DictTypePO.java`,
                    await ejs.render(
                        await fs.getFtplEjs(`/${autoEjsBasePath}/pojo/po/DictTypePO.ftpl.ejs`),
                        {
                            projectInfo: projectInfo,
                            baseDependence: baseDependence,
                            basePackage: basePackage,
                            util: util,
                            fn: this.fn
                        }));

                // dict data
                await fs.writeFile(`${autoSourceBasePath}/pojo/po/DictDataPO.java`,
                    await ejs.render(
                        await fs.getFtplEjs(`/${autoEjsBasePath}/pojo/po/DictDataPO.ftpl.ejs`),
                        {
                            projectInfo: projectInfo,
                            baseDependence: baseDependence,
                            basePackage: basePackage,
                            util: util,
                            fn: this.fn
                        }));
            }
        }

        if (projectInfo.isThird) {
        await fs.writeFile(`${autoSourceBasePath}/pojo/po/I18nPO.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/pojo/po/I18nPO.ftpl.ejs`),
                {
                    projectInfo: projectInfo,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    util: util,
                    fn: this.fn
                }));
        }

        await fs.writeFile(`${autoSourceBasePath}/pojo/po/AdvancedSearchPO.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsBasePath}/pojo/po/AdvancedSearchPO.ftpl.ejs`),
                {
                    projectInfo: projectInfo,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    util: util,
                    fn: this.fn
                }));

        if (projectInfo.templateCode === 'server-runtime' && !projectInfo.isMonolithic) {
            await fs.writeFile(`${autoSourceBasePath}/pojo/po/FlowDoneAssigneePO.java`,
                await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsBasePath}/pojo/po/FlowDoneAssigneePO.ftpl.ejs`),
                    {
                        projectInfo: projectInfo,
                        baseDependence: baseDependence,
                        basePackage: basePackage,
                        util: util,
                        fn: this.fn
                    }));

            await fs.writeFile(`${autoSourceBasePath}/pojo/po/FlowTodoAssigneePO.java`,
                await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsBasePath}/pojo/po/FlowTodoAssigneePO.ftpl.ejs`),
                    {
                        projectInfo: projectInfo,
                        baseDependence: baseDependence,
                        basePackage: basePackage,
                        util: util,
                        fn: this.fn
                    }));
        }

        basePackage = projectInfo.basePackage + ".auto.pojo.vo.system";

        await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/system/AppOperateLogPageListVO.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/system/AppOperateLogPageListVO.ftpl.ejs`),
                {
                    projectInfo: projectInfo,
                    tables: tables,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    util: util,
                    fn: this.fn
                }));

        await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/system/package-info.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/system/package-info.ftpl.ejs`),
                {basePackage: basePackage}));

        if (projectInfo.isSyncDict) {
            await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/system/DictDataListVO.java`,
                await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/system/DictDataListVO.ftpl.ejs`),
                    {basePackage: basePackage}));
        }

        if (projectInfo.templateCode === 'server-runtime' && !projectInfo.isMonolithic) {
            await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/system/Task.java`,
                await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/system/FlowTaskVO.ftpl.ejs`),
                    {basePackage: basePackage}));

            await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/system/TaskPerms.java`,
                await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/system/FlowTaskPerms.ftpl.ejs`),
                    {basePackage: basePackage}));
        }

        await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/system/ImportResultVO.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/system/ImportResultVO.ftpl.ejs`),
                {basePackage: basePackage}));

        await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/system/ExportResultVO.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/system/ExportResultVO.ftpl.ejs`),
                {basePackage: basePackage}));

        await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/system/AdvancedSearchVO.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/system/AdvancedSearchVO.ftpl.ejs`),
                {basePackage: basePackage}));

        basePackage = projectInfo.basePackage + ".auto.pojo.query.system";

        await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/system/AppOperateLogPageListQuery.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/system/AppOperateLogPageListQuery.ftpl.ejs`),
                {
                    projectInfo: projectInfo,
                    tables: tables,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    util: util
                }));


        await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/system/AppSequenceInfoQuery.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/system/AppSequenceInfoQuery.ftpl.ejs`),
                {
                    projectInfo: projectInfo,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    util: util,
                }));

        await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/system/FindSequenceQueryRule.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/system/FindSequenceQueryRule.ftpl.ejs`),
                {
                    projectInfo: projectInfo,
                    baseDependence: baseDependence,
                    basePackage: basePackage,
                    util: util,
                }));

        await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/system/package-info.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/system/package-info.ftpl.ejs`),
                {basePackage: basePackage}));

        if (projectInfo.isSyncDict) {
            await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/system/GetDictByCodeQuery.java`,
                await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/system/GetDictByCodeQuery.ftpl.ejs`),
                    {
                        projectInfo: projectInfo,
                        tables: tables,
                        baseDependence: baseDependence,
                        basePackage: basePackage,
                        util: util
                    }));
        }

        if (projectInfo.templateCode === 'server-runtime') {
            await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/system/GetDictByCodesQuery.java`,
                await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/system/GetDictByCodesQuery.ftpl.ejs`),
                    {basePackage: basePackage}));

            await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/system/ListDictDataByTypeCodeQuery.java`,
                await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/system/ListDictDataByTypeCodeQuery.ftpl.ejs`),
                    {basePackage: basePackage}));

            await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/system/GetDictByCodesVO.java`,
                await ejs.render(
                    await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/system/GetDictByCodesVO.ftpl.ejs`),
                    {basePackage: projectInfo.basePackage + ".auto.pojo.vo.system"}));
        }

        await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/system/AdvancedSearchQuery.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/system/AdvancedSearchQuery.ftpl.ejs`),
                {basePackage: basePackage}));

        basePackage = projectInfo.basePackage + ".auto.enums";
        await fs.writeFile(`${autoSourceApiBasePath}/enums/DomainSequenceRuleEnum.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsApiBasePath}/enums/DomainSequenceRuleEnum.ftpl.ejs`),
            {basePackage: basePackage}));

        await fs.writeFile(`${autoSourceApiBasePath}/enums/ImportModeEnum.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsApiBasePath}/enums/ImportModeEnum.ftpl.ejs`),
            {basePackage: basePackage}));

        await fs.writeFile(`${autoSourceApiBasePath}/enums/ImportRuleEnum.java`, await ejs.render(
            await fs.getFtplEjs(`/${autoEjsApiBasePath}/enums/ImportRuleEnum.ftpl.ejs`),
            {basePackage: basePackage}));

        if (projectInfo.isSyncDict) {
            await fs.writeFile(`${autoSourceApiBasePath}/enums/DictTypeTypeEnum.java`, await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/enums/DictTypeTypeEnum.ftpl.ejs`),
                {basePackage: basePackage}));
        }

        basePackage = projectInfo.basePackage + ".auto.pojo.form.system";

        await fs.writeFile(`${autoSourceApiBasePath}/pojo/form/system/AdvancedSearchForm.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/form/system/AdvancedSearchForm.ftpl.ejs`),
                {basePackage: basePackage}));

        basePackage = projectInfo.basePackage + ".auto.pojo.common";
        // 生成公共对象
        // 附件
        await fs.writeFile(`${autoSourceApiBasePath}/pojo/common/AttachmentFieldInfo.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/common/AttachmentFieldInfo.ftpl.ejs`),
                {basePackage: basePackage}));
        // 地址
        await fs.writeFile(`${autoSourceApiBasePath}/pojo/common/AddressFieldInfo.java`,
            await ejs.render(
                await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/common/AddressFieldInfo.ftpl.ejs`),
                {basePackage: basePackage}));

        // 用户
        // await fs.writeFile(`${autoSourceApiBasePath}/pojo/common/UserFieldInfo.java`,
        //     await ejs.render(
        //         await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/common/UserFieldInfo.ftpl.ejs`),
        //         {basePackage: basePackage}));

        // 部门
        // await fs.writeFile(`${autoSourceApiBasePath}/pojo/common/DeptFieldInfo.java`,
        //     await ejs.render(
        //         await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/common/DeptFieldInfo.ftpl.ejs`),
        //         {basePackage: basePackage}));
    }
}
