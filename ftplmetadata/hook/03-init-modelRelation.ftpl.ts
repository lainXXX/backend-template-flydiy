import { fs, path, MD, env, ejs, _alias, _fn, util } from '@flydiy/sandbox';

export async function preHandle(): Promise<void> {
  const projectType: string = MD.projectInfo.projectType;
  const basePackage: string = MD.projectInfo.basePackage ;
  const databaseType: string = MD.projectInfo.databaseType;
  const packageType: string = MD.projectInfo.packageType;
  const moduleName: string = MD.projectInfo.moduleName;
  const versionName: string = MD.projectInfo.baseDependence.name;
  const components: any[] = MD.projectInfo.components;


}

export async function postHandle(): Promise<void> {
  // console.info('postHandle.metadata--->', alias);
}
