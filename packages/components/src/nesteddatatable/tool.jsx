import SonDataTable from './SonDataTable.vue'
export const indentSize = 0;
export function privateExpandedRowRender(record, index, indent, expanded, props) {
	const {lazyLoading = true} = props;
	const expandedRowRenderParam = {
		record,
		index,
		indent,
		expanded,
	};
	return <SonDataTable
		{...props}
		expandedRowRenderParam={expandedRowRenderParam}
		lazyLoading={lazyLoading}
	/>;
}

export function getNewExpandedRowKeysWhenDataRefresh(allSelectedRows, pageDataList, oldExpandedRowKeys, topMajorKey) {
	const parentRows = [];
	const addParentRowRecord = (parentRowRecord) => {
		if (parentRowRecord) {
			parentRows.push(parentRowRecord);
			addParentRowRecord(parentRowRecord.__parentRowRecord);
		}
	};
	allSelectedRows.forEach((row) => {
		row && addParentRowRecord(row.__parentRowRecord);
	});
	const newExpandedRowKeySet = new Set();
	getPageSelectRowsObj(parentRows, pageDataList, topMajorKey).pageSelectedRows.forEach((row) => {
		if (row.__parentRowRecord) {
			newExpandedRowKeySet.add(row.__key);
		} else {
			newExpandedRowKeySet.add(row[topMajorKey]);
		}
	});
	oldExpandedRowKeys.forEach((key) => {
		newExpandedRowKeySet.add(key);
	});
	return [...newExpandedRowKeySet];
}

export function getNewExpandedRowKeys(expanded, expandedRowKeys, recordKey) {
	const newExpandedRowKeys = [...expandedRowKeys];
	if (expanded) {
		newExpandedRowKeys.push(recordKey);
	} else {
		const index = newExpandedRowKeys.findIndex((value => {
			return value === recordKey;
		}));
		if (index > -1) {
			newExpandedRowKeys.splice(index, 1);
		}
	}
	return newExpandedRowKeys;
}

export function judgeRowsIncludesRow(row = {}, judgeRows = [], topMajorKey) {
	return judgeRows.some((judgeRow) => {
		return judgeRowIsSame(row, judgeRow, topMajorKey);
	});
}

export function judgeRowIsSame(row, otherRow, topMajorKey) {
	if (!row || !otherRow) {
		return false;
	}
	if (row.__parentRowRecord || otherRow.__parentRowRecord) {
		if (!!row.__parentRowRecord && !!otherRow.__parentRowRecord) {
			return row.__key === otherRow.__key && judgeRowIsSame(row.__parentRowRecord, otherRow.__parentRowRecord, topMajorKey);
		} else {
			return false;
		}
	} else {
		return row[topMajorKey] === otherRow[topMajorKey];
	}
}

export function getPageSelectRowsObj(pageData=[], allSelectedRows=[], topMajorKey) {
	const pageSelectedRows = [];
	const pageNotSelectedRows = [];
	pageData.forEach((pageRow) => {
		if (judgeRowsIncludesRow(pageRow, allSelectedRows, topMajorKey)) {
			pageSelectedRows.push(pageRow);
		} else {
			pageNotSelectedRows.push(pageRow);
		}
	});
	const otherPageSelectedRows = allSelectedRows.filter((row) => {
		return !judgeRowsIncludesRow(row, pageSelectedRows, topMajorKey);
	});
	return {
		pageSelectedRows,
		pageNotSelectedRows,
		otherPageSelectedRows,
	};
}