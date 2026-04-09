<template>
    <component :is="_renderFtpTypeDetailInfo"/>
</template>
<script lang="jsx" setup>
import {DetailInfo} from "@amix/components"
import { TreeSelect } from "ant-design-vue";


let _this  = getCurrentInstance().proxy;

const state = reactive({
    businessCategory: [],
    businessSubcategory: {},
    businessDetail: {},
    orgItems:[],
    treeSelectValue:[],
    loading:true,
})

const refactorData = (data) => {
    return data.map(item => {
      if (item.children?.length) {
        item.children =  refactorData(item.children)
      }
      return {
        children: item.children,
        title: item.value.name,
        key: item.value.code,
        value: item.value.code
      }
    })
}

onMounted(() => {
  _this.$rest.get(`/org/allOrgTree`).then(result => {
    state.orgItems = refactorData(result.data);

    state.loading = false;
    debugger
  })
})

const formReady = (voinfo) => {
  _this.voinfo = voinfo;
  // _this.businessCategory = _this.voinfo.getDictItems('businessCategory');
  // _this.businessSubcategory = _this.voinfo.getDictItems('businessSubcategory');
  // _this.businessDetail = _this.voinfo.getDictItems('businessDetail');
  // _this.voinfo.setItemOnChange('businessCategory', (val) => businessCategoryOnChange(val));
  // _this.voinfo.setItemOnChange('businessSubcategory', (val) => businessSubcategoryOnChange(val));
  const orgId = _this.voinfo.getValue("orgId")
  state.treeSelectValue = orgId?.split(',');
  _this.voinfo.setItemTemplate('orgId', () => {
    return <div style={{width: '100%'}}><TreeSelect
        treeData={state.orgItems} // 自定义数据的时候，可以使用这种方式导入
        onChange={(value) => treeChange(value)}
        value={state.treeSelectValue || []}
        dictCodeTreeLeafOnly
        multiple={true}
        treeCheckable={true}
        treeDefaultExpandAll={true}
        // showCheckedStrategy={'SHOW_PARENT'}
        maxTagCount={1}
        showSearch={false}
        placeholder={'请选择部门'}
    ></TreeSelect></div>
  });
}

const treeChange = (value) => {
  state.treeSelectValue = value || [];
  _this.voinfo.setValue("orgId", value.length > 0 ? value.join(',') : null);
}

const props = defineProps({
  ftpTypeId: String
})

// const businessCategoryOnChange = (value) => {
//     const dictItem = _this.voinfo.getDictItem('businessCategory', value);
//     _this.voinfo.setValue('businessSubcategory', null);
//     _this.voinfo.setItemDict('businessSubcategory', _this.businessSubcategory.filter(item => item['sortCode'].startsWith(dictItem['sortCode'])))
// }
//
// const businessSubcategoryOnChange = (value) => {
//     const dictItem = _this.voinfo.getDictItem('businessSubcategory', value);
//     _this.voinfo.setValue('businessDetail', null);
//     _this.voinfo.setItemDict('businessDetail', _this.businessDetail.filter(item => item?.sortCode.startsWith(dictItem?.sortCode)))
// }

const save = (cb) => {
    _this.voinfo.saveData((error, res) => {
        cb && cb(error, res)
    });
}

const _renderFtpTypeDetailInfo = () => {

    return (
        <DetailInfo 
            dataFormId = 'configuration-FtpCatalogDetaiInfo'
            params = {{ftpTypeId: props.ftpTypeId || ''}}
            formReady = {formReady}
        />
    )

}

defineExpose({
  save,
})

</script>