import { fs, path, MD, env, ejs, _alias, _fn, util } from '@flydiy/sandbox';

export async function preHandle(): Promise<void> {

  // 分组
  fs.addFn('groupBy', function (list, fn) {
    const groups = {};
    list.forEach(function (o) {
      const group = JSON.stringify(fn(o));
      groups[group] = groups[group] || [];
      groups[group].push(o);
    });

    //返回数组
    return Object.keys(groups).map(function (group) {
        return groups[group];
    });
  });


  const logicInfos: any[] = MD.logicInfos;
  const logicInputParams: any[] = MD.logicInputParams;
  const logicOutputParams: any[] = MD.logicOutputParams;
  const sqlInfos: any[] = MD.sqlInfos;
  const sqlParams: any[] = MD.sqlParams;

  for (let logic of logicInfos) {


  }


}

export async function postHandle(): Promise<void> {
  // console.info('postHandle.metadata--->', alias);
}
