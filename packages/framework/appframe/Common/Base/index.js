import {get} from '../../../src/lib/rest';



/**
 * 取流程基础数据(未结束)
 * @param procDefKey(流程定义key)
 * @param objectId(对象编号)
 * @param objectType(对象类型)
 */
export const getWorkFlowProcAndTask = (procDefKey, objectId, objectType) => {
	const url = `/workflow/ExtWorkFlowController/getWorkFlowProcAndTask/${procDefKey}/${objectId}/${objectType}`;
	return get(url);
};


/**
 * 取流程基础数据(已结束)
 * @param procDefKey(流程定义key)
 * @param objectId(对象编号)
 * @param objectType(对象类型)
 */
 export const getWorkFlowProcAndTaskForFinish = (procDefKey, objectId, objectType) => {
	const url = `/workflow/ExtWorkFlowController/getWorkFlowProcAndTaskForFinish/${procDefKey}/${objectId}/${objectType}`;
	return get(url);
};

export default { getWorkFlowProcAndTask, getWorkFlowProcAndTaskForFinish};
