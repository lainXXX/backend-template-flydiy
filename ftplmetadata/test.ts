// import{fs, path, MD, env, ejs, util, _fn} from '@flydiy/sandbox';
//
// function nain() {
// 	const data = [];
// 	const selectList: string[] = data.map((apiDefinition, index)=>{
// 		const id = util.uncapFirst(apiDefinition.base.methodName);
// 		return `<select id="${id}" resultType="${BASE.basePackage}.auto.pojo.domain.${util.capFirst(BASE.interfaceName)}${util.capFirst(apiDefinition.base.methodName)}DO">
//          ${sqlReplaceArr[index].toString()}
//      </select>`;
// 	})
//
// 	const string = `<?xml version="1.0" encoding="UTF-8"?>
// <!DOCTYPE mapper PUBLIC "-//mybatis.org//DTD Mapper 3.0//EN" "http://mybatis.org/dtd/mybatis-3-mapper.dtd">
// <mapper namespace="<%- BASE.basePackage %>.auto.dao.<%=util.capFirst(BASE.interfaceName) %>Mapper">
//
//     <!-- 根据业务场景和索引自行优化SQL -->
//     ${selectList.join('\n')}
// </mapper>
// `;
// }
