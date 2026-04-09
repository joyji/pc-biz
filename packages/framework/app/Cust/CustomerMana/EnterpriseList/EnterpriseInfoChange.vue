<script lang="jsx" setup>

import {DetailInfo, Fieldset} from "@amix/components";
import {cache} from '@amix/tools';
import EnterpriseRefCreditInfo from "./EnterpriseRefCreditInfo.vue";
import EnterpriseRefProjectInfo from "./EnterpriseRefProjectInfo.vue";

    let _this  = getCurrentInstance().proxy;

    const props = defineProps({
        param: Object,
        readOnly:  Boolean
    })
const state = reactive({
  notify : false,
})

onMounted(() => {
  const procId = props.param.procId
  _this.$rest.get(`/workflow/query/getWkflNotifyAllUsers/${procId}`, null, null, 'workflow').then((res) => {
    if (res && res.data && res.data.length > 0) {
      let userId = cache.getUser().id;
      if (res.data.indexOf(userId) !== -1) {
        state.notify = true;
      }
    }
  })
})

const formReady = (voinfo) => {
  _this.voinfo = voinfo;
  _this.voinfo.setItemOnChange('invoiceInfoChange', (val) => invoiceInfoChangeEvent(val))
  _this.voinfo.setItemOnChange('taxQualification', (val) => taxQualificationChangeEvent(val))

  _this.voinfo.setItemOnChange('custName', val => custNameChange(val));
         _this.voinfo.setItemSuffix('openingBank', () => {
      return (
        <DataTablePicker
          dataFormId="common-bankLine"
          pageSize={10}
          formReady={(volist)=>volist.addTemplate([<div style={{color:'red'}}>若查询不到开户行信息，请联系系统管理员</div>])}
          dataReady={dataReady1}
          contextPath='config'
          title = '请选择开户行信息'
          onOk={(e, row) => {
            row && _this.voInfo.setData({
              openingBank:row.whlnam,//开户行
            });

          }}
        />
      );
    });
    }
    const dataReady1 =(voList)=>{
        _this.voList = voList
        _this.voList.getData().forEach(element => {
            element.pvccod = element.pvccod +'0000'
        });
        //省份
        _this.pvccodDictItems = _this.voList.getColumnDict('pvccod')
        const pvccodDictItems1 = _this.pvccodDictItems.filter(item => item.sortCode.length == 2)
            _this.voList.setColumnDict('pvccod', pvccodDictItems1)
        //城市
        _this.ctycodDictItems = _this.voList.getColumnDict('ctycod')
        const ctycodDictItems1 = _this.pvccodDictItems.filter(item => item.sortCode.length == 4 || item.code != '110000' || item.code != '120000' || item.code != '310000' || item.code != '500000')
            _this.voList.setColumnDict('ctycod', ctycodDictItems1)

        }
    const dataReady = (voinfo) => {
        _this.voInfo = voinfo;
        const invoiceInfoChange = _this.voinfo.getValue('invoiceInfoChange');
        invoiceInfoChangeEvent(invoiceInfoChange);
        const passed = _this.voinfo.getValue('passed');

        if( passed){
            if (passed === 'Y') {
                _this.voinfo.setItemNotes('custName',()=><Icon type="gy-pass-2" style={{fontSize:'80px',color:'blue',verticalAlign:'middle',marginTop:'-23px'}}/>)
            } else if (passed === 'N') {
                _this.voinfo.setItemNotes('custName',()=><Icon type="gy-unpass-2" style={{fontSize:'80px',color:'blue',verticalAlign:'middle',marginTop:'-23px'}}/>)
            }
        }
    }

    const save = (cb) => {
        _this.voinfo.saveData(cb)
            .then(() => {
                _this.voinfo.refresh();
            });
    }

    const tempSave = (cb) => {
        return _this.voinfo.saveWithoutValidate(cb);
    }

    const getData = () => {
        return _this.voinfo.getData();
    }

    const qccCheck = (cb) => {
        const data = _this.voinfo.getData();
        _this.voinfo.invoke('qccCheck', data)
            .then( res => {
                _this.voinfo.setData({
                    ...data,
                    passed: res.custName === data.custName ? "Y" : "N"
                })
                cb && cb()
            })
            .catch(err => {
                _this.$Modal.error({
                    title: langData.base.appframe.common.getProcessDataFailed,
                    content: err.message,
                });
            })
    }

    const refresh = () => {
      _this.voinfo.refresh({},()=>{
        dataReady(_this.voinfo)
      })
    }

    const invoiceInfoChangeEvent = (value) => {

        const {voinfo} = _this;

      if (value === 'Y') {
        voinfo.setItemVisible('taxNo', true)
        voinfo.setItemVisible('taxQualification', true)
        voinfo.setItemVisible('openingBank', true)
        voinfo.setItemVisible('bankAccountNo', true)
        voinfo.setItemVisible('invoiceAddress', true)
        voinfo.setItemVisible('invoiceTelephone', true)
        //同时必输
        voinfo.setItemRequired('taxNo', true)
        voinfo.setItemRequired('taxQualification', true)
      } else {
        voinfo.setItemVisible('taxNo', false)
        voinfo.setItemVisible('taxQualification', false)
        voinfo.setItemVisible('openingBank', false)
        voinfo.setItemVisible('bankAccountNo', false)
        voinfo.setItemVisible('invoiceAddress', false)
        voinfo.setItemVisible('invoiceTelephone', false)
        // 否则不必输
        voinfo.setItemRequired('taxNo', false)
        voinfo.setItemRequired('taxQualification', false)
      }

      let taxQualification = voinfo.getValue('taxQualification');
      //开票信息中纳税人类别为一般纳税人时，【开票地址、开票电话、开户账号】必填，开户行非必填，均不校验输入格式；
      // 若为非一般纳税人时，【开票地址、开票电话、开户行、开户账号】非必填，均不校验输入格式；
      if (taxQualification !== null && taxQualification !== undefined && taxQualification === 'GeneralTaxpayer') {
        voinfo.setItemRequired('invoiceAddress', true);
        voinfo.setItemRequired('invoiceTelephone', true);
        voinfo.setItemRequired('bankAccountNo', true);
      } else {
        voinfo.setItemRequired('openingBank', false);
        voinfo.setItemRequired('bankAccountNo', false);
        voinfo.setItemRequired('invoiceAddress', false);
        voinfo.setItemRequired('invoiceTelephone', false);
      }
    }

const taxQualificationChangeEvent = (value) => {
  const {voinfo} = _this;
  if (value === 'GeneralTaxpayer') {
    voinfo.setItemRequired('invoiceAddress', true);
    voinfo.setItemRequired('invoiceTelephone', true);
    voinfo.setItemRequired('bankAccountNo', true);
  } else {
    voinfo.setItemRequired('invoiceAddress', false);
    voinfo.setItemRequired('invoiceTelephone', false);
    voinfo.setItemRequired('bankAccountNo', false);
    voinfo.setItemRequired('openingBank', false);
  }
}

    const custNameChange = (value) => {
        _this.voinfo.setValue('invoiceCustName', value);
    }

    const _render = () => {
        return (
            <div>
                <DetailInfo
                    dataFormId="cust-EnterpriseInfoChangeDetailInfo"
                    formReady= {formReady}
                    reading={props.readOnly}
                    dataReady= {dataReady}
                    params= {{applyId: props.param.applyId}}
                    contextPath={'cust'}
                />
                {
                    // props.param.workflowTask.taskDefKey === "_task_key_001" ? <div/>:
                        <div>
                            <Fieldset legend="授信信息">
                                <EnterpriseRefCreditInfo custId={props.param.custId}/>
                            </Fieldset>
                          {(props.param.workflowTask.taskDefKey === "_task_key_001" || state.notify) ? null : <>
                            <Fieldset legend="项目清单">
                                <EnterpriseRefProjectInfo custId={props.param.custId} />
                            </Fieldset>
                          </>}
                        </div>
                }

            </div>

        )
    }

    defineExpose({save, tempSave, getData, qccCheck,refresh})
</script>

<template>
    <component :is='_render'></component>
</template>

<style lang="less">

</style>