<!--
 * @Author: lhmou
 * @Date: 2024-04-12 11:36:45
 * @LastEditTime:
 * @LastEditors:
 * @Description:
-->
<template>
    <component :is='render'></component>
</template>
<script lang="jsx" setup>
import DataTableFilterTools from './DataTableFilterTools';


let _this  = getCurrentInstance().proxy;
const props = defineProps({
    param: Object,
})
const state = reactive({
    content: [],
    behavior: [],
})
onMounted(() => {
    getBehaviorContentClass()
    getBehaviorClass()
})
const getBehaviorContentClass = () => {
    let content = [];
    _this.$rest.get(`/dict/getDictByCode/BehaviorContentClass`).then((data) => {
        if(data.code==='0000000'){
            data.data.items.map((item) => {
            content.push(<Option key={item.code}>{item.name}</Option>);
        })
        }
        state.content = content
    })
}
const getBehaviorClass = () => {
    let behavior = [];
    _this.$rest.get(`/dict/getDictByCode/BehaviorClass`).then((data) => {
        if(data.code==='0000000'){
            data.data.items.map((item) => {
                behavior.push(<Option key={item.code}>{item.name}</Option>);
        })
        }
        state.behavior = behavior
    })
}
const exportExcel = (isAll) => {
    //行为审计数据
    _this.voList.exportExcel(isAll, langData.base.appframe.audit.behaviorAuditData + '.xlsx')
};

const formReady = (voList) => {
    _this.voList = voList

    _this.voList.addButton([{
        name: langData.base.appframe.system.export,
        type: 'primary',
        icon: 'svg-btn-export',
        onClick: () => exportExcel(true)
    },
    ]);
    _this.voList.setFilterItemTemplate("behaviorClass", (filter) => {
        return DataTableFilterTools.getFilterTemplate(filter, (
            <Select
                allowClear
                placeholder={langData.base.src.components.pleaseSelect}
                showSearch
                onChange={behaviorChange}
            >
                {state.behavior}
            </Select>
        ));
    });

    _this.voList.setFilterItemTemplate("behaviorContentClass", (filter) => {
        return DataTableFilterTools.getFilterTemplate(filter, (
            <Select
                allowClear
                placeholder={langData.base.src.components.pleaseSelect}
                showSearch
                onChange={contentChange}
            >
                {state.content}
            </Select>
        ));
    });

}
const dataReady = (voList) => {
    _this.voList = voList;
    _this.voList.setColumnTemplate('operationTimeDisplay', (text, record, i) => {
        return (<span>{record.operationTime}</span>);
    })
    _this.voList.setColumnTemplate('requestQueryString', (text, record, i) => {
        let str = record.requestQueryString?.length > 20 ? record.requestQueryString.substring(0, 20) + "..." : record.requestQueryString;
        return (<Tooltip title={record.requestQueryString}>{str}</Tooltip>);
    })
};
const behaviorChange = (value) => {
    _this.voList.setFilterValue({ "behaviorClass": value })
    let dictKey = "BehaviorContentClass";
    switch (value) {
        case "Visit": dictKey = "BehaviorVisitClass"; break;
        case "Browse": dictKey = "BehaviorBrowseClass"; break;
        case "Click": dictKey = "BehaviorClickClass"; break;
    }
    let content = [];
    _this.$rest.get(`/dict/getDictByCode/` + dictKey).then((res) => {
        let data = {}
        if(res.code==='00000000'){
            data = res.data
        }
        data.items.map((item) => {
            content.push(<Option key={item.code}>{item.name}</Option>);
        });
        state.content = content;
        const itemCodeArr = data.items.map((item) => {
            return item.code;
        });
        const { behaviorContentClass } = _this.voList.getFilter();
        if (!itemCodeArr.contains(behaviorContentClass)) {
            _this.voList.setFilterValue({ 'behaviorContentClass': null });
        }
    })
}

const contentChange = (value) => {
    _this.voList.setFilterValue({ "behaviorContentClass": value })
}

const getPropsHistoryObj = () => {
    return {
        history: props.param.history || false,
    }
};


const render = () => {
    return (
        <DataTable
            dataFormId="monitor-AuditBehaviorSessionDetail"
            ref={instance => _this.instance = instance}
            dataReady={dataReady}
            formReady={formReady}
            params={
                {
                    sessionId: props.param?.record?.sessionId,
                    operationTime: props.param?.record?.operationTime,
                    ...getPropsHistoryObj(),
                }
            }
        />
    )
}
</script>
<style lang="">

  </style>