<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>
import {DataTable, DetailInfo} from "@amix/components"
import {openCustDetailPage} from "@/hooks/useAfterApiHook";

const _this  = getCurrentInstance().proxy

const props = defineProps(['param','readOnly']);

const state = reactive({"customerId":'1'});

onMounted(() => {
  _this.$rest.post('/lawsuitapply/getHasContract', {
    "lawsuitApplyId": props.param.lawsuitApplyId
  }, null, 'after').then(result => {
  }).catch(errr => {
    _this.$Notify.error(errr);
  });

})
onUnmounted(() => {
  // 处理在组件卸载时需要清理或取消的逻辑，执行清理工作、取消事件监听、取消异步请求等
  _this.$flexTabs.refresh(props.param.preId)
});

const custDataReady =(voCustList)=>{
  _this.voCustList = voCustList
}

const infoDataReady = (voInfo) => {
  _this.voInfo = voInfo
  /**
   * 设置后缀
   */
  if (!props.readOnly){
    _this.voInfo.setItemSuffix('customerName', () => {
      return (
          <DataTablePicker
              dataFormId="cust-all_lawsuitApply"
              pageSize={10}
              contextPath={'cust'}
              title = '选择客户'
              onOk={(e, row) => {
                const cust = row;
                if(cust===undefined||cust === null){
                  _this.$Message.warn("请选择一行数据进行操作");
                } else {
                  state.customerId = cust.id;
                  _this.$rest.post('/lawsuitapply/getContractByCustId', {
                    "custId": cust.id,
                    "lawsuitApplyId": props.param.lawsuitApplyId,
                    "customerName": cust.custName,
                    "certiNo": cust.custCertificateNo,
                    "customerId": cust.id
                  }, null, 'after').then(result => {
                    _this.voList.refresh();
                    _this.voInfo.setValue('customerName', cust.custName)
                    _this.voInfo.setValue('certiNo', cust.custCertificateNo)
                    _this.voInfo.setValue('customerId', cust.id)
                  }).catch(errr => {
                    _this.$Notify.error(errr);
                  });
                }
              }}
          />
      );
    });

    // _this.voInfo.setItemSuffix('lawHandleManagerName', () => {
    //   return (
    //       <DataTablePicker
    //           dataFormId="system-SelectRoleForUserList"
    //           contextPath="config"
    //           pageSize={5}
    //           title={'请选择资产处置经理'}
    //           params={{roleId:'R0504'}}
    //           onOk={(e, row) => {
    //             if (row) {
    //               _this.voInfo.setValue('lawHandleManagerName', row.name)
    //               _this.voInfo.setValue('lawHandleManagerId', row.id)
    //             }
    //           }}
    //       />
    //   )
    // })

  }
}

const dataCompanyOrPersonCustReady =(voList)=>{
  _this.companyOrPersonCustList = voList
}

// 合同列表
const addObj = (record) => {

  _this.$openModal(<DataTable dataFormId="cust-company_or_person_lawsuitApply"
                              contextPath={'cust'}
                              dataReady= {dataCompanyOrPersonCustReady}
                              pageSize={10} />, {
    defaultButton: true,
    title: '选择诉讼对象',
    width: '50%',
    height: '50%',
    onOk: (modal, component, btn) => {
      const user = _this.companyOrPersonCustList.getSelectedRow()
      if(user===undefined||user.length===0){
        _this.$Message.warn("请选择一行数据进行操作");
      }else{
        for(let i = 0; i < record.lawsuitObject.length; i++) {
          if (record.lawsuitObject[i].id === user.id){
            modal.close()
            return;
          }
        }

        record.lawsuitObject.push({ "name": user.custName, "id": user.id, "custType": user.custType })

        modal.close()
      }
    },
    onCancel: (a, b) => {
    }
  });

}
const delObj = (record,index) => {
  if (record.lawsuitObject[index].id !== record.custId){
    record.lawsuitObject.splice(index,1)
  }else{
    _this.$Message.error("当前诉讼对象为承租人,禁止删除");
  }
}
const listFormReady = (voList) => {
  _this.voList = voList
  _this.voList.setColumnTemplate('contractNo', (text, record, i) => {
    return <div>
      <a onClick={() => lookContract(record)} style={{ color: '#0f56D5' }}>{record.contractNo} </a>
    </div>;
  });
  _this.voList.setColumnTemplate("supplierName", (text, record, i) => {
    if(text){
      return (
        <div>
          <a onClick={() => openCustDetailPage(_this, record.supplierCustId)}>{text}</a>
        </div>
    )
    }
    return '--'
   
  });
  _this.voList.setColumnTemplate("lawsuitObject", (text, record, i) => {
    const lawsuitObjectArra=[];
    if(record.lawsuitObject==null||record.lawsuitObject===undefined||record.lawsuitObject.length===0){
      lawsuitObjectArra.push({"name":record.custName,"id":record.custId})
      record.lawsuitObject=lawsuitObjectArra
    }else{
      if( typeof record.lawsuitObject==="string"){
        const temp=record.lawsuitObject.replaceAll("\\", "")
        record.lawsuitObject=temp
        record.lawsuitObject=JSON.parse(record.lawsuitObject)
      }

    }
    if (props.readOnly) {
      return (
        <div>
          {
            record.lawsuitObject.map((item, index) => {
              return (
                <div key={index}>
                  <a onClick={() => viewCust({ custId: item.id, custType: item.custType })} style={{ color: '#0f56D5' }}>
                    {item.name}</a>
                </div>
              );
            })
          }
        </div>
      )
    }
    return (
      <div>
        {
          record.lawsuitObject.map((item, index) => {
            const isLastItem = index === record.lawsuitObject.length - 1;
            if(item.id!==record.custId){
             return  <div key={index}>
                <a onClick={()=>viewCust({custId:item.id,custType:item.custType})} style={{ color: '#0f56D5' }}>
                  {item.name}</a>
               <>
                 &nbsp;
                 {isLastItem && (
                     <Icon
                         type="Icon-Card-Fold"
                         style={{color: '#0f56d5'}}
                         onClick={() => addObj(record)}
                     />
                 )}
                    &nbsp;
                    <Icon
                      type="Icon-Card-Unfold"
                      style={{ color: 'red' }}
                      onClick={() => delObj(record, index)}
                    />
                  </>
              </div>
            }
            return (
              <div key={index}>
                <a onClick={()=>viewCust({custId:item.id,custType:item.custType})} style={{ color: '#0f56D5' }}>
                  {item.name}</a>
                {(
                  <>
                  &nbsp;
                    <Icon
                      type="Icon-Card-Fold"
                      style={{ color: '#0f56d5' }}
                      onClick={() => addObj(record)}
                    />
                  </>
                )}
              </div>
            );
          })
        }
      </div>
    )
  })
  if(!props.readOnly){
    _this.voList.addButton(
        [
          {
            name: "删除",
            type: "primary",
            onClick: del
          }
        ]
    )
  }

  _this.voList.setColumnTemplate('custName', (text, record, i) => {
    record.custType = 'CUST_INFO_COMPANY';
    return <a onClick={() => viewCust(record)}>{record.custName}</a>;
  });
  _this.voList.setColFixed(['contractNo','lessorName',"custName"],'left')

}

const viewCust = (record) => {

  if (record.custId === null || record.custId === undefined || record.custId === '') {
    _this.$Message.error('历史数据：无该诉讼客户信息')
    return;
  }

  if (record.custType && record.custType === 'CUST_INFO_COMPANY') {
    _this.$flexTabs.open('客户详情', 'Cust/CustomerMana/EnterpriseList/EnterpriseInfo', {
      id: record.custId,
      readOnly: true,
      authCheck: true
    });
  } else if (record.custType && record.custType === 'CUST_INFO_PERSON') {
    _this.$flexTabs.open('客户详情', 'Cust/CustomerMana/Individual/IndividualInfo', {
      id: record.custId,
      readOnly: true
    })
  }
}


const lookContract = (record) => {
  _this.$rest.post(`/contractLedger/checkContractAuth/${record.contractNo}`, {}, undefined, 'after').then(res => {
    if (res && res.data) {
      _this.$flexTabs.open('合同详情', 'After/ContractLedger/ContractDetail', {
        contractApplyId: record.contractApplyId,
        contractStage: 1,
        contractId: record.contractId,
        supplierId: record.supplierId,
        projNo: record.projNo,
        projManageId: record.pmId,
        custName: record.custName,
        contractNo: record.contractNo,
        custId: record.custId
      });
    } else {
      _this.$Message.error('未拥有权限！')
    }
  })
}

const listDataReady = (voList) => {
};

const del = () => {
  const selectedRows = _this.voList.getAllSelectedRows()
  if (selectedRows.length === 0) {
    _this.$Message.error("请选择要删除的数据！")
    return;
  }
  const contractIdArray = []
  selectedRows.forEach((item) => {
    contractIdArray.push(item.lawsuitApplyContractId)
  })
  _this.$Modal.confirm({
    title: "提示",
    content: "是否确定删除？",
    onOk: () => {
      _this.$rest.post('/lawsuitapply/delLawsuitApplyContract', {
        "contractIds": contractIdArray.join(",")
      }, null, 'after').then((value) => {
        _this.$Message.success("删除成功");
        _this.voList.refresh();
      }).catch(e => {
        _this.$Notify.error(e.message);
      });
    },
  });
}

const save = (cb) => {
  _this.voInfo.saveData((err, values) => {

    cb(err, values)
  })
}

/**
 * 返回基本信息
 * @returns {*}
 */
const getBasicInfo = () => {
  return  _this.voInfo.getData();
}
/**
 * 返回诉讼合同
 */
const getContractList = () => {
  return  _this.voList.getData();
}
const getLawsuitApplyId = () => {
  return props.param.lawsuitApplyId;
}

const getOp = () => {
  return props.param.record.op
}

const _render = () => {
  if(props.param.record.op==='add'){
    return <div>
      <Fieldset legend="基本信息">
        <DetailInfo
            dataFormId="lawsuitapply-addBasicInfo"
            dataReady={infoDataReady}
            reading={props.readOnly}
            contextPath="after"
            params={{lawsuitApplyId:props.param.lawsuitApplyId}}
        />
      </Fieldset>
      <Fieldset legend="诉讼合同信息">

        <DataTable
            dataFormId="lawsuitapply-addContractList"
            formReady={listFormReady}
            dataReady={listDataReady}
            contextPath="after"
            reading={props.readOnly}
            selectionType="multiple"
            params={{lawsuitApplyId:props.param.lawsuitApplyId}}
        />
      </Fieldset>

    </div>
  }else{
    return <div>
      <Fieldset legend="基本信息">

        <DetailInfo
            dataFormId="lawsuitapply-updateBasicInfo"
            dataReady={infoDataReady}
            reading={props.readOnly}
            contextPath="after"
            params={{lawsuitApplyId:props.param.lawsuitApplyId}}
        />
      </Fieldset>
      <Fieldset legend="诉讼合同信息">
        <DataTable
            dataFormId="lawsuitapply-updateContractList"
            formReady={listFormReady}
            dataReady={listDataReady}
            contextPath="after"
            selectionType="multiple"
            params={{lawsuitApplyId:props.param.lawsuitApplyId}}
        />


      </Fieldset>

    </div>
  }

}
defineExpose({
  // 暴露方法供父组件调用
  getBasicInfo,
  getContractList,
  getLawsuitApplyId,
  getOp
})
</script>
<style lang='less'>

</style>
