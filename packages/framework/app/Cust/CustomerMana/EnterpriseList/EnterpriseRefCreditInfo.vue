<script lang="jsx" setup>

    import {DataTable, DetailInfo} from "@amix/components";
    
    let _this  = getCurrentInstance().proxy;


    const props = defineProps({custId: String})


    const dataReady = (volist) => {
        _this.volist = volist;
        _this.volist.setColumnTemplate('creditAmount', (text, record, index) => {
            return (
                <div>
                    <div>验货前付款授信总额度: {record.prepayCreditAmt}</div>
                    <div>无发票付款授信总额度: {record.noInvoiceCreditAmt}</div>
                </div>
            )
        })

        _this.volist.setColumnTemplate('usedAmount', (text, record, index) => {
            return (
                <div>
                    <div>验货前付款已用额度: {record.prepayCreditUsedAmt}</div>
                    <div>无发票付款已用额度: {record.noInvoiceCreditUsedAmt}</div>
                </div>
            )
        })
        _this.volist.setColumnTemplate('unusedAmount', (text, record, index) => {
            return (
                <div>
                    <div>验货前付款剩余额度: {record.prepayResidueAmt}</div>
                    <div>无发票付款剩余额度: {record.noInvoiceResidueAmt}</div>
                </div>
            )
        })

        _this.volist.setColumnTemplate('custName', (text, record, index) => {
            return (
                <a onClick={() => {
                    _this.$flexTabs.open('客户详情','Cust/CustomerMana/EnterpriseList/EnterpriseInfo',{
                        id: props.custId,
                        readOnly: true
                    })
                }}>{text}</a>
            )
        })

      _this.volist.setColumnTemplate('creditNo', (text, record, index) => {
        return (
            <a onClick={() => creditNo(record)}>{text}</a>
        )
      })


    }


    const creditNo = (row) => {
      // 数据状态为待提交且申请人为当前登录用户-可编辑
      if(row.approvalStatus === '01'){
        _this.$flexTabs.open('供应商准入', 'Cust/Supplier/Access/SupplierAccessProcessor', {
          record: {
            taskId: row.taskId,
            procInstId: row.procInstId,
            procDefId: row.procDefId,
            pageParam: row.pageParam
          },
          preId: props.param.__id
        });
      }else {
        _this.$flexTabs.open('供应商准入详情', 'Cust/Supplier/Access/SupplierAccessDetail', {
          suppAccessId: row.suppAccessId,
          readOnly: true
        });
      }
    }

    const _render = () => {

        return (
            <div>
                <div>
                    <DataTable
                        dataFormId="cust-EnterpriseRefCreditInfo"
                        params={{custId: props.custId}}
                        dataReady= {dataReady}
                        contextPath={'cust'}
                    />
                </div>
            </div>
        )

    }

</script>

<template>
    <component :is="_render" />
</template>

<style lang="less">

</style>