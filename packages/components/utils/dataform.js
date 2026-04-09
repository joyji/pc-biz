import * as rest from '../src/rest'

/**
 * 获取模板源数据
 * 以前API名称为getDataFormMeta,在名称上dataform.js就已经表示DataForm了，已经具备上下文了，因此这里API简化
 * @param dataFormId
 * @returns {*}
 */
export const getMeta = (dataFormMeta, id, param,contextPath) => {
  if (param) {
    return rest.get(`${dataFormMeta}/${id}/${param}`,{},{},contextPath)
  }
  return rest.get(`${dataFormMeta}/${id}`,{},{},contextPath)
}

export const getDataOne = (dataFormDataOne, id, param,contextPath) => {
	return rest.get(`${dataFormDataOne}/${id}/${param}`,{},{},contextPath)
}

export const getDataList = (dataFormDataList, id, param, sort, index, size, scParam,contextPath) =>
  rest.post(`${dataFormDataList}/${id}/${param}/${sort}/${index||0}-${size}`, scParam,{},contextPath);

export const queryDataList = (id,param,sort,index,size, scParam,contextPath) => {
	return rest.get(`/dataform/custom-compare-pattern/data/list/${id}/${param}/${sort}/${index}-${size}`,scParam,{},contextPath);
};

/**
 * 调用dataForm对应Handler上绑定的方法
 * @param dataFormId
 * @param func
 * @param param
 */
export const invokeMethod = (dataFormInvoke, dataFormId, funcName, param,contextPath) => rest.post(`${dataFormInvoke}/${dataFormId}/${funcName}`, param,{},contextPath)

export const saveDataOne = (dataFormDataOneSave, dataFormId, param, type,contextPath) => rest[type](`${dataFormDataOneSave}/${dataFormId}`, param,{},contextPath)

export const saveDataList = (dataFormDataListSave, dataFormId, param, type,contextPath) => rest[type](`${dataFormDataListSave}/${dataFormId}`, param,{},contextPath)

export const deleteDataItem = (dataFormDataItemDelete, dataFormId, param,contextPath) => rest.post(`${dataFormDataItemDelete}/${dataFormId}`, param,{},contextPath)

export const deleteDataList = (dataFormDataListDelete, dataFormId, param,contextPath) => rest.post(`${dataFormDataListDelete}/${dataFormId}`, param,{},contextPath)

export const validateDataOne = (dataFormDataOneValidate, dataFormId, param,contextPath) => rest.post(`${dataFormDataOneValidate}/${dataFormId}`, param,{},contextPath)

export const validateDataList = (dataFormDataListValidate, dataFormId, param,contextPath) => rest.post(`${dataFormDataListValidate}/${dataFormId}`, param,undefined,contextPath)

export const exportExcel = (exportApi, id, param, sort, index, size, scParam,contextPath) => {
  return rest.download(`${exportApi}/${id}/${param}/${sort}/${index}-${size}`, 'post', scParam,undefined,undefined,contextPath)
}

export const multiSheetExportExcel = (multiSheetDataExcel, id, param, sort, index, size, scParam,contextPath) => rest.download(`${multiSheetDataExcel}/${id}/${param}/${sort}/${index}-${size}`, 'post', scParam,undefined,undefined,contextPath)

export const queryExcelDataList = (id, param, sort, index, size, scParam,contextPath) => {
	return rest.download(
		`/dataform/custom-compare-pattern/excel/data/list/${id}/${param}/${sort}/${index}-${size}`,
		'post',
		scParam,undefined,contextPath);
};

export const asyncExportExcel = (exportApi, id, param, sort, index, size, scParam,contextPath, pageSize) => {
  if (!pageSize || pageSize <= 0) {
    pageSize = 10000;
  }
  const array = []
  Object.keys(scParam).forEach((key) => {
    const value = scParam[key];
    array.push(key.concat('=', value instanceof Array ? encodeURIComponent(JSON.stringify(value)) : encodeURIComponent(value)))
  })
  return rest.post(`${exportApi}/${id}/${param}/${sort}/${index}-${size}/${pageSize}`, array.join('&'),
  {headers: {
    'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
    'X-Requested-With': 'XMLHttpRequest'
  }},contextPath)
}