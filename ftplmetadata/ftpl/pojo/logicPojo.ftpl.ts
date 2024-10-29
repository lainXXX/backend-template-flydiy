// import {ejs, fs, util} from '@flydiy/sandbox';
// import {MainHandler} from "../../handler.interface";
// import {FN} from "../../function/util/fn.util";
//
// export function register() {
//     return new LogicPojoFtpl();
// }
//
// export class LogicPojoFtpl extends MainHandler {
//
//
//     in: {
//         projectInfo: any,
//         baseDependence: any,
//         apis: any,
//         tables: any,
//         projectCode: string,
//         basePackage: string,
//     }
//
//     fn: {
//         getOutputObjectRealType: any,
//         getInputObjectRealType: any
//         isInputObjectForm: any;
//         getUnPackageOutputParams: any;
//         getVarRawName: any;
//         getUnPackageInputParams: any;
//     }
//
//     init(MD: any) {
//         this.in = {
//             projectInfo: MD.projectInfo,
//             baseDependence: MD.projectInfo.baseDependence,
//             apis: MD.apis,
//             tables: MD.tables,
//             projectCode: MD.projectCode,
//             basePackage: MD.basePackage,
//         }
//
//         this.fn = {
//             isInputObjectForm: FN.isInputObjectForm,
//             getInputObjectRealType: FN.getInputObjectRealType,
//             getOutputObjectRealType: FN.getOutputObjectRealType,
//             getUnPackageOutputParams: FN.getUnPackageOutputParams,
//             getUnPackageInputParams: FN.getUnPackageInputParams,
//             getVarRawName: FN.getVarRawName,
//         };
//
//     }
//
//     async action() {
//         const apis = this.in.apis;
//         const projectInfo = this.in.projectInfo;
//         const tables = this.in.tables;
//         const baseDependence = this.in.baseDependence;
//         const DATA_DOMAIN_OBJECT = 'Object';
//         // 逻辑类名前缀
//         const logicClassNamePrefix = projectInfo.logicClassNamePrefix;
//
//         // Ejs模版文件基础路径api包
//         const autoEjsApiBasePath = '{projectCode}-auto-api/src/main/java/{basePackage}/auto';
//         // 代码源文件的基础路径api包
//         const autoSourceApiBasePath = `${this.in.projectCode}-auto-api/src/main/java/${this.in.basePackage}/auto`;
//
//         if (apis === null || apis.length === 0) {
//             return;
//         }
//
//         // 导包
//         let commonImports: string[] = [];
//         commonImports.push(`import ${projectInfo.basePackage}.auto.enums.*;`);
//         commonImports.push(`import ${projectInfo.basePackage}.auto.pojo.form.system.*;`);
//         commonImports.push(`import ${projectInfo.basePackage}.auto.pojo.vo.system.*;`);
//         commonImports.push(`import ${projectInfo.basePackage}.auto.pojo.query.system.*;`);
//         commonImports.push(`import ${projectInfo.basePackage}.auto.pojo.common.AttachmentFieldInfo;`);
//
//         for (const api of apis) {
//             const apiDefinitions: any[] = api.apiDefinitions;
//             const entityName = util.capFirst(api.className);
//             const moduleType = api.moduleType;
//             for (let apiDefinition of apiDefinitions) {
//                 const base = apiDefinition.base;
//
//                 if (base.status != 'UNFINISH') {
//                     // 设置出参类型的命名
//                     let outParamType = '';
//                     const outParam = apiDefinition.outParams.find(m => m.propertyType === DATA_DOMAIN_OBJECT);
//                     if (outParam) {
//                         // 出参对象的命名
//                         outParamType = util.capFirst(logicClassNamePrefix) + this.fn.getOutputObjectRealType(base.apiType, base.className, base.methodName);
//
//                         let basePackage = projectInfo.basePackage + ".auto.pojo.vo.logic";
//                         // vo对象
//                         await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/logic/${outParamType}.java`,
//                             await ejs.render(
//                                 await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/logic/Logic_EntityVO.ftpl.ejs`),
//                                 {
//                                     apiDefinition: apiDefinition,
//                                     entityName: entityName,
//                                     moduleType: moduleType,
//                                     tables: tables,
//                                     projectInfo: projectInfo,
//                                     baseDependence: baseDependence,
//                                     basePackage: basePackage,
//                                     apiClassName: outParamType,
//                                     logicImports: commonImports,
//                                     logicClassNamePrefix: logicClassNamePrefix,
//                                     util: util,
//                                     fn: this.fn
//                                 }));
//                     }
//
//                     // 设置入参类型的命名
//                     let inParamType = '';
//                     const inParam = apiDefinition.inputParams.find(m => m.propertyType === DATA_DOMAIN_OBJECT);
//                     if (inParam) {
//                         // 入参对象的命名
//                         inParamType = util.capFirst(logicClassNamePrefix) + this.fn.getInputObjectRealType(base.apiType, base.className, base.methodName);
//
//                         // form对象
//                         if (this.fn.isInputObjectForm(base.apiType) === 'update') {
//
//                             let basePackage = projectInfo.basePackage + ".auto.pojo.form.logic";
//
//                             await fs.writeFile(`${autoSourceApiBasePath}/pojo/form/logic/${inParamType}.java`,
//                                 await ejs.render(
//                                     await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/form/logic/Logic_EntityForm.ftpl.ejs`),
//                                     {
//                                         apiDefinition: apiDefinition,
//                                         projectInfo: projectInfo,
//                                         entityName: entityName,
//                                         moduleType: moduleType,
//                                         tables: tables,
//                                         baseDependence: baseDependence,
//                                         basePackage: basePackage,
//                                         apiClassName: inParamType,
//                                         logicImports: commonImports,
//                                         logicClassNamePrefix: logicClassNamePrefix,
//                                         util: util,
//                                         fn: this.fn
//                                     }));
//
//                             if (base.apiType === 'START_WORK_FLOW') {
//                                 let apiClassName = util.capFirst(logicClassNamePrefix) + util.capFirst(base.className) + util.capFirst(base.methodName);
//                                 await fs.writeFile(`${autoSourceApiBasePath}/pojo/form/logic/${apiClassName}DTO.java`,
//                                     await ejs.render(
//                                         await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/form/logic/Logic_EntityDTO.ftpl.ejs`),
//                                         {
//                                             apiDefinition: apiDefinition,
//                                             projectInfo: projectInfo,
//                                             entityName: entityName,
//                                             moduleType: moduleType,
//                                             tables: tables,
//                                             baseDependence: baseDependence,
//                                             basePackage: basePackage,
//                                             apiClassName: apiClassName,
//                                             logicImports: commonImports,
//                                             logicClassNamePrefix: logicClassNamePrefix,
//                                             util: util,
//                                         }));
//                             }
//
//                         } else {
//
//                             let basePackage = projectInfo.basePackage + ".auto.pojo.query.logic";
//
//                             await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/logic/${inParamType}.java`,
//                                 await ejs.render(
//                                     await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/logic/Logic_EntityQuery.ftpl.ejs`),
//                                     {
//                                         tables: tables,
//                                         apiDefinition: apiDefinition,
//                                         projectInfo: projectInfo,
//                                         baseDependence: baseDependence,
//                                         basePackage: basePackage,
//                                         apiClassName: inParamType,
//                                         logicImports: commonImports,
//                                         logicClassNamePrefix: logicClassNamePrefix,
//                                         util: util,
//                                         fn: this.fn
//                                     }));
//
//                         }
//                     }
//                 }
//                 if (apiDefinition.connectorAINodes) {
//                     for (let connectorAINode of apiDefinition.connectorAINodes) {
//                         let basePackage = projectInfo.basePackage + ".auto.pojo.domain";
//                         let ParamType = "Connector" + util.capFirst(connectorAINode.name) + "Query";
//                         await fs.writeFile(`${autoSourceApiBasePath}/pojo/domain/${ParamType}.java`,
//                             await ejs.render(
//                                 await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/domain/ConnectorQuery.ftpl.ejs`),
//                                 {
//                                     connectorMethodName: connectorAINode.name,
//                                     tables: tables,
//                                     apiDefinition: apiDefinition,
//                                     projectInfo: projectInfo,
//                                     baseDependence: baseDependence,
//                                     basePackage: basePackage,
//                                     apiClassName: ParamType,
//                                     logicImports: commonImports,
//                                     logicClassNamePrefix: logicClassNamePrefix,
//                                     inputParamList: connectorAINode.nodeInputParams,
//                                     util: util,
//                                     fn: this.fn
//                                 }));
//
//                         basePackage = projectInfo.basePackage + ".auto.pojo.domain";
//                         ParamType = "Connector" + util.capFirst(connectorAINode.name) + "VO";
//                         await fs.writeFile(`${autoSourceApiBasePath}/pojo/domain/${ParamType}.java`,
//                             await ejs.render(
//                                 await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/domain/ConnectorVO.ftpl.ejs`),
//                                 {
//                                     connectorMethodName: connectorAINode.name,
//                                     tables: tables,
//                                     apiDefinition: apiDefinition,
//                                     projectInfo: projectInfo,
//                                     baseDependence: baseDependence,
//                                     basePackage: basePackage,
//                                     apiClassName: ParamType,
//                                     logicImports: commonImports,
//                                     logicClassNamePrefix: logicClassNamePrefix,
//                                     outParamList: connectorAINode.nodeOutputParams,
//                                     util: util,
//                                     fn: this.fn
//                                 }));
//
//                     }
//                 }
//             }
//         }
//
//         let basePackage = projectInfo.basePackage + ".auto.pojo.vo.logic";
//
//         await fs.writeFile(`${autoSourceApiBasePath}/pojo/vo/logic/package-info.java`,
//             await ejs.render(
//                 await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/vo/logic/package-info.ftpl.ejs`),
//                 {basePackage: basePackage}));
//
//         basePackage = projectInfo.basePackage + ".auto.pojo.form.logic";
//
//         await fs.writeFile(`${autoSourceApiBasePath}/pojo/form/logic/package-info.java`,
//             await ejs.render(
//                 await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/form/logic/package-info.ftpl.ejs`),
//                 {basePackage: basePackage}));
//
//         basePackage = projectInfo.basePackage + ".auto.pojo.query.logic";
//
//         await fs.writeFile(`${autoSourceApiBasePath}/pojo/query/logic/package-info.java`,
//             await ejs.render(
//                 await fs.getFtplEjs(`/${autoEjsApiBasePath}/pojo/query/logic/package-info.ftpl.ejs`),
//                 {basePackage: basePackage}));
//
//     }
// }
