<!--
 * @Author: rhuang
 * @Date: 2022-03-25 09:53:25
 * @LastEditTime: 2022-04-01 14:56:23
 * @LastEditors: rhuang
 * @Description: bankcardlist
-->

<template>
  <component :is="render"/>
</template>
<script lang="jsx" setup>
import {DataTable, Fieldset} from "@amix/components"
import AddSharedCreditSupplierPicker from './AddSupplierSharedCreditPicker.vue'

const props = defineProps({
  suppAccessId: String,
  procId: String,
  readOnly: String,
  setData:Function,
  getValue:Function,
  refresh:Function,
  getSubRegionComponent:Function
})

const attrs = useAttrs()
const {proxy} = getCurrentInstance()
const _this = proxy;
_this.roReadOnly = props.readOnly

const addSharedCreditSupplier = () => {
  _this.$openModal(<AddSharedCreditSupplierPicker {...props} {...attrs}/>, {
    defaultButton: true,
    title: '共享额度供应商维护',
    suppAccessId: props.suppAccessId,
    onOk: (modal, component, btn) => {
      component.saveInfo((err, value) => {
        if (!err) {
          modal.close();
          tableRefresh()
        } else {
          btn.setLoading(false)
        }
      })

    }
  })
}

const editSharedCreditSupplier = () => {
  const row = _this.formList.getSelectedRow();
  _this.$openModal(<AddSharedCreditSupplierPicker/>, {
    defaultButton: true,
    title: '共享额度供应商维护',
    suppSharedId: row.suppSharedId,
    suppAccessId: props.suppAccessId,
    readOnly: _this.roReadOnly,
    onOk: (modal, component, btn) => {
      component.saveInfo((err, values) => {
        if (!err) {
          modal.close();
          tableRefresh();
          if (row.creditType === 'Access'){
            props.refresh(values.prepayCreditAmt,values.noInvoiceCreditAmt,values.suppType,values.supplierRating);
          }
        } else {
          btn.setLoading(false)
        }
      })
    }
  })
}


const deleteRecord = () => {
  const selectedRows = _this.formList.getSelectedRows()
  _this.$Modal.confirm({
    title: '删除确认',
    content: '您确定删除吗?',
    onOk: () => {
      // 选择项中如包含默认生成共享额度则不允许删除
      const defaultSharedCreditSupplier = selectedRows.filter(item => item.creditType === 'Access')
      if (defaultSharedCreditSupplier.length !==0){
        _this.$Message.error("默认初始化共享额度供应商记录不可删除!")
        return;
      }
      _this.formList.deleteRows(selectedRows).then((value) => {
        tableRefresh();
      })
    }
  })
}

const judgeInfo = (isCreditShare) => {
  if (isCreditShare === 'Y'){
    const data = _this.formList.getData();
    const access = data.filter(item => item.creditType === `Access`);
    if (!access[0]?.prepayCreditAmt || !access[0].noInvoiceCreditAmt){
      return 1;
    }
  }
  return 0;
}

const tableRefresh = () => {
  _this.formList.refresh()
  props.getSubRegionComponent&&props.getSubRegionComponent('TaskFile').tableRefresh&&props.getSubRegionComponent('TaskFile').tableRefresh()
}

const taskFileRefresh = () => {
  props.getSubRegionComponent&&props.getSubRegionComponent('TaskFile').tableRefresh&&props.getSubRegionComponent('TaskFile').tableRefresh()
}

const formReady = (formList) => {
  _this.formList = formList
  if (!_this.roReadOnly){
    _this.formList.addButton([
      {
        name: '新增',
        onClick: () => addSharedCreditSupplier()
      },
      {
        name: '修改',
        selectBind: true,
        onClick: () => editSharedCreditSupplier()
      },
      {
        name: '删除',
        onClick: () => deleteRecord(),
        selectBind: true
      },
      {
        name: '法诉查询',
        type: "primary",
        onClick: () => hfQuery(),
        selectBind: true
      }
    ])
  }
  _this.formList.setColumnTemplate("custName", (text, record, i) => {
    return (
        <a
            onClick={() =>
                _this.$flexTabs.open(record.custName,'Cust/CustomerMana/EnterpriseList/EnterpriseInfo',{
                  custId:record.custCode,
                  id :record.suppId,
                  relationId:record.enterpriseId,
                  custName:record.custName,
                  readOnly : true
                })
            }
        >
          {text}
        </a>
    );
  });
}
const dataReady = (formList) => {
  _this.formList = formList;
  // _this.formList.totalFooter(null,["prepayCreditAmt","prepayCreditProAmt","prepayCreditAdvAmt","prepayCreditUsedAmt","prepayCreditResidueAmt","noInvoiceCreditAmt","noInvoiceCreditProAmt","noInvoiceCreditAdvAmt","noInvoiceCreditUsedAmt","noInvoiceCreditResidueAmt"])
  _this.formList.totalFooter(null,["prepayCreditProAmt","prepayCreditAdvAmt","prepayCreditUsedAmt","noInvoiceCreditProAmt","noInvoiceCreditAdvAmt","noInvoiceCreditUsedAmt"])
}

const hfQuery = () => {
  const selected = _this.formList.getSelectedRows();
  if (!selected) {
    _this.$Message.warn('请至少选择一条！');
    return;
  }
  if (selected.length>1) {
    _this.$Message.warn('请选择一条数据！');
    return;
  }
  const suppId = selected[0].suppId;
  const customerName = selected[0].custName;
  const certNo = selected[0].idNo;
  let filterRows = [];
  _this.$rest.post(`/supp/access/hfQueryAndLegal`,{
    suppId,
    procId :props.procId,
    objectId :props.suppAccessId,
    objectType :'Access'
  }).then(res=>{
      taskFileRefresh();
      res.forEach(row=>{
      if(!filterRows.find(item=>item.customerName===row.customerName)){
        filterRows.push(row)
      }
    })
    if (!filterRows || filterRows.size() === 0) {
      _this.$Message.error('请先查询法诉信息！')
    }else{
      _this.$Message.success('法诉查询成功，已更新附件')
      // _this.$flexTabs.open('法诉详情', 'Public/Risk/hf/HfRiskInfoTab', {cust :filterRows});
    }
    }  
  ).catch(err => {
    _this.$Message.error('法诉信息查询，返回数据解析异常，请联系管理员！')
    console.log('法诉信息查询，返回数据解析异常，请联系管理员！' + err.message);
  });
}

const getData = () => {
  return _this.formList.getData();
}

const render = () => {
  return (
      <Fieldset legend="共享供应商用信情况">
        <div style="overflow-y:auto; max-height: 360px;">
          <DataTable
              dataFormId="supplier-SupplierSharedCreditStartList"
              formReady={formReady}
              dataReady={dataReady}
              params={{suppAccessId: props.suppAccessId}}
              showPagination={false}
              contextPath={'cust'}
              pageSize={0}
              autoScroll={{y:700}}
              canSelect={true}
              disableAutoScroll={true}
          />
        </div>
      </Fieldset>
  )
}

defineExpose({
  judgeInfo,
  tableRefresh,
  getData
})
</script>
<style lang="less">
</style>
