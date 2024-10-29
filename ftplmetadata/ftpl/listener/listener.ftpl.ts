// import {ejs, fs, util} from '@flydiy/sandbox';
// import {MainHandler} from "../../handler.interface";
//
// export function register() {
//     return new ListenerFtpl();
// }
//
// export class ListenerFtpl extends MainHandler {
//
//
//     in: {
//         projectInfo: any,
//         baseDependence: any,
//         tables: any,
//         projectCode: any,
//         basePackage: any,
//     }
//
//     init(MD: any) {
//         this.in = {
//             projectInfo: MD.projectInfo,
//             baseDependence: MD.projectInfo.baseDependence,
//             tables: MD.tables,
//             projectCode: MD.projectCode,
//             basePackage: MD.basePackage,
//         }
//
//     }
//
//     async action() {
//
//         const tables = this.in.tables;
//         const projectInfo = this.in.projectInfo;
//         const baseDependence = this.in.baseDependence;
//
//         // 数据表模型类名前缀
//         const tableClassNamePrefix = projectInfo.tableClassNamePrefix;
//
//         let basePackage = projectInfo.basePackage + ".auto.listener";
//
//         // Ejs模版文件基础路径
//         const autoEjsBasePath = '{projectCode}-auto/src/main/java/{basePackage}/auto';
//         // 代码源文件的基础路径
//         const autoSourceBasePath = `${this.in.projectCode}-auto/src/main/java/${this.in.basePackage}/auto`;
//
//         if (tables == null || tables.length == 0) {
//             return;
//         }
//
//         let allListeners: any[] = [];
//
//         for (const tableInfo of tables) {
//             let table = tableInfo.table;
//             if (table.workKey != '') {
//
//                 // 类名
//                 let className = util.capFirst(tableClassNamePrefix) + table.className;
//
//                 // 流程键
//                 let processCode = table.workKey;
//
//                 // 流程名称
//                 let processName = table.workName;
//
//                 let workTenantId = 'default';
//
//                 let listenerImports: string[] = [];
//                 listenerImports.push(`import ${projectInfo.basePackage}.auto.service.basics.*;`)
//
//                 if (processCode && processName && workTenantId) {
//                     // Workflowlistener
//                     await fs.writeFile(`${autoSourceBasePath}/listener/${className}FlowCenterListener.java`, await ejs.render(
//                         await fs.getFtplEjs(`/${autoEjsBasePath}/listener/Workflow_Listener.ftpl.ejs`),
//                         {
//                             projectInfo: projectInfo,
//                             processCode: processCode,
//                             workName: processName,
//                             className: className,
//                             baseDependence: baseDependence,
//                             basePackage: basePackage,
//                             listenerImports: listenerImports,
//                             util: util,
//                         }));
//                     allListeners.push(className);
//                 }
//             }
//
//         }
//
//         // 生成旧版流程默认的回调事件监听器
//         if (allListeners != null && allListeners.length > 0) {
//             await fs.writeFile(`${autoSourceBasePath}/listener/DefaultAutoFlowCenterListener.java`, await ejs.render(
//                 await fs.getFtplEjs(`/${autoEjsBasePath}/listener/DefaultAutoWorkflowListener.ftpl.ejs`),
//                 {
//                     metadata: allListeners,
//                     projectInfo: projectInfo,
//                     baseDependence: baseDependence,
//                     basePackage: basePackage,
//                     util: util,
//                 }));
//         }
//
//         // 生成新版流程默认的回调事件监听器
//         if (projectInfo.templateCode === 'server-runtime') {
//             await fs.writeFile(`${autoSourceBasePath}/listener/ProcessEventListenerImpl.java`, await ejs.render(
//                 await fs.getFtplEjs(`/${autoEjsBasePath}/listener/ProcessEventListenerImpl.ftpl.ejs`),
//                 {
//                     metadata: allListeners,
//                     projectInfo: projectInfo,
//                     baseDependence: baseDependence,
//                     basePackage: basePackage,
//                     util: util,
//                 }));
//
//             await fs.writeFile(`${autoSourceBasePath}/listener/BusinessDataUpdateListenerImpl.java`, await ejs.render(
//                 await fs.getFtplEjs(`/${autoEjsBasePath}/listener/BusinessDataUpdateListenerImpl.ftpl.ejs`),
//                 {
//                     metadata: allListeners,
//                     projectInfo: projectInfo,
//                     baseDependence: baseDependence,
//                     basePackage: basePackage,
//                     util: util,
//                 }));
//         }
//
//         // 生成包信息
//         await fs.writeFile(`${autoSourceBasePath}/listener/package-info.java`, await ejs.render(
//             await fs.getFtplEjs(`/${autoEjsBasePath}/listener/package-info.ftpl.ejs`),
//             {basePackage: basePackage}));
//     }
//
// }
