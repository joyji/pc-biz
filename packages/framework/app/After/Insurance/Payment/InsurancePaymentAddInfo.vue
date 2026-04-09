<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import { Upload } from '@amix/components';
import { reactive, useAttrs } from 'vue';

let _this  = getCurrentInstance().proxy;
const props = defineProps({
  payDetailId: {
    type: String
  },flag: {
    type: String
  }
})
const attrs = useAttrs()
const state = reactive({
  companyAccountAlias:[]
})
_this.custInfo = [];

const pageParam = attrs.param
const id = attrs.param.payDetailId
const taskDefKey = attrs.param.workflowTask.taskDefKey

const formReady = async(voInfo) => {
  
  _this.voInfo = voInfo

  console.log(pageParam)

  _this.dictItems = JSON.parse(JSON.stringify(_this.voInfo.getDictItems('settleMode')))

  _this.voInfo.setValue('payDetailId', pageParam.payDetailId)
  _this.voInfo.setValue('payBatchNo', pageParam.payBatchNo)
  _this.voInfo.setValue('businessDirection', pageParam.businessDirection)
  _this.voInfo.setValue('sponsorId', pageParam.sponsorId)
  _this.voInfo.setValue('sponsorName', pageParam.sponsorName)
  props.payDetailId = pageParam.payDetailId
  let payChannel = _this.voInfo.getValue('payChannel');
  if (taskDefKey === 'insurance_payment_01') {
    _this.voInfo.setValueReadonly('payAmt', false);
    _this.voInfo.setValueReadonly('payerId', false);
    _this.voInfo.setValueReadonly('payChannel', false);
    _this.voInfo.setValueReadonly('belongCompany', false);
    _this.voInfo.setValueReadonly('companyAccountAlias', payChannel === 'BankAndEnt');
    _this.voInfo.setValueReadonly('settleMode', false);
    _this.voInfo.setValueReadonly('remark', false);

  }
  await  queryCustThirdInsurance()
  if(taskDefKey === 'insurance_payment_01' ){
    await  signMethodChangeInit(_this.voInfo.getValue('payerId'))
  _this.voInfo.setItemOnChange('payerId', value => {
    signMethodChange(value)
  });
  }else{
    await  signMethodChangeInit(_this.voInfo.getValue('payerId'))
  _this.voInfo.setItemOnChange('payerId', value => {
    signMethodChangeInit(value)
  });
    
  }
  await initCompany()

  _this.voInfo.setItemOnChange('counterAccountName', value => {
    counterAccountNameChange(value)
  });


  if(!payChannel){
    _this.voInfo.setValue('payChannel', 'ManualPayment')

  }
  initPayChannel(payChannel)

  // await initCompanyAccount()
  //监听支付通道
  _this.voInfo.setItemOnChange('payChannel', value => {
    payChannelChange(value)
  });
  //支付金额
  _this.voInfo.setItemOnChange('payAmt', value => {
    payAmtChange(value)
  });

  //监听别名
  _this.voInfo.setItemOnChange('companyAccountAlias', value => {
    accountAliasChange(value)
  });
  //监听公司主体
  _this.voInfo.setItemOnChange('belongCompany', value => {
    belongCompanyChange(value)
  });
  let addressDict = _this.voInfo.getDictItems('counterAccountCity')
  _this.voInfo.setItemDict('counterAccountCity',()=>{
   return  addressDict.map(i=>removeThirdLevelChildren(i))
  })
  _this.voInfo.setItemOnChange('counterAccountCity', changeCounterAccountCity);

}
const changeCounterAccountCity = (value) => {
   let province = _this.voInfo.getDictItems('counterAccountCity').find(i => (i.code === value) ||
      (i.children && i.children.find(c => c.code === value)));
  if (province) {
    _this.voInfo.setValue('counterAccountProvince', province.code)
  }
  _this.voInfo.setValue('counterAccountCity', value)
}
const removeThirdLevelChildren = (obj,level=1)=>{
  if(Array.isArray(obj.children)){
    obj.children = obj.children.map(child=>{
      return removeThirdLevelChildren(child,level+1)
    })
    if(obj.code==='110000'||obj.code==='120000'||obj.code==='310000'||obj.code==='500000'||level ==2){
      delete obj.children

    }

  }
  return obj
}
const payAmtChange = (value) => {
  const payer = _this.voInfo.getValue('payer');

  changeFundsUse(payer,value);

}

const changeFundsUse = (payer,payAmt) => {

  _this.voInfo.setValue('fundsUse',payer+','+payAmt);

}

 
const belongCompanyChange = (value) => {
  //监听公司主体 调接口
  queryCompanyAccount()

}
const accountAliasChange = (value) => {
  const belongCompany = _this.voInfo.getValue('belongCompany')

  state.companyAccountAlias.map(acc => {
    if (acc.lessorId === belongCompany) {
      acc.lessorAccountInfoDTOS.map(item => {
        if (value === item.bankAccountAlias) {
          //本方银行
          _this.voInfo.setValue('companyAccountBank', item.bankName)
          //本方账户名称
          _this.voInfo.setValue('companyAccountName', item.bankAccountName)
          //本方账号
          _this.voInfo.setValue('companyAccountNo', item.accountNo)

        }
      })
    }


  })

}
const initPayChannel = (value) => {



//银企直连
if (value === 'BankAndEnt') {
  _this.voInfo.setItemDict('settleMode', () => {
    return _this.dictItems.filter(item => ['payfund6'].contains(item.code));
  })
    //结算方式
    _this.voInfo.setValue('settleMode', 'payfund6')
    _this.voInfo.setItemRequired('companyAccountAlias', true);
    _this.voInfo.setItemRequired('companyAccountBank', true);
    _this.voInfo.setItemRequired('companyAccountName', true);
    _this.voInfo.setItemRequired('companyAccountNo', true);
} else if (value === 'ManualPayment') {
  //人工支付 
  _this.voInfo.setItemDict('settleMode', () => {
    return _this.dictItems;
  })
   _this.voInfo.setItemRequired('companyAccountAlias', false);
   _this.voInfo.setItemRequired('companyAccountBank', false);
   _this.voInfo.setItemRequired('companyAccountName', false);
   _this.voInfo.setItemRequired('companyAccountNo', false);
}

}

const payChannelChange = (value) => {



  //银企直连
  if (value === 'BankAndEnt') {
    _this.voInfo.setItemDict('settleMode', () => {
      return _this.dictItems.filter(item => ['payfund6'].contains(item.code));
    })
      //结算方式
      _this.voInfo.setValue('settleMode', 'payfund6')
      //必输
      _this.voInfo.setItemRequired('companyAccountAlias', true);
      _this.voInfo.setItemRequired('companyAccountBank', true);
      _this.voInfo.setItemRequired('companyAccountName', true);
      _this.voInfo.setItemRequired('companyAccountNo', true);

  } else if (value === 'ManualPayment') {
    //人工支付 
    _this.voInfo.setItemDict('settleMode', () => {
      return _this.dictItems;
    })
    //非必输
    _this.voInfo.setItemRequired('companyAccountAlias', false);
    _this.voInfo.setItemRequired('companyAccountBank', false);
    _this.voInfo.setItemRequired('companyAccountName', false);
    _this.voInfo.setItemRequired('companyAccountNo', false);
    
  }
  _this.voInfo.setValueReadonly('companyAccountAlias', value === 'BankAndEnt');
  //调用一次
   queryCompanyAccount()
}
   
//初始化公司主体
const initCompany = () => {
  return new Promise((resolve,reject)=>{
    _this.voInfo.invoke('queryCompanyInfo', _this.voInfo.getData()).then((data) => {
     _this.voInfo.setItemDict('belongCompany',()=>{
      return data.map(item=>{
        return {
          code:item.lessorId,
          name:item.lessorName
        }
      })
    })
     resolve()
  }).catch(e=>[
    reject(e)
  ])
  })


}

//默认初始化 公司主体 账户别名
const initCompanyAccount = () => {
  return new Promise((resolve,reject)=>{
    _this.voInfo.invoke('queryCompanyAccountAlias', _this.voInfo.getData()).then((data) => {
      state.companyAccountAlias=data
      data.map(a=>{
      _this.voInfo.setItemDict('companyAccountAlias', () => a.lessorAccountInfoDTOS.map(item => {
      return {
        ...item,
        code: item.bankAccountAlias,
        name: item.bankAccountAlias
      }
      }))
     })
     if(!_this.voInfo.getValue('companyAccountAlias')){
      //赋默认值 银企直连默认取 121916317510301
      const payChannel=_this.voInfo.getValue('payChannel')
      const belongCompany=_this.voInfo.getValue('belongCompany')

      let defaultAccount =data[0]?.lessorAccountInfoDTOS[0]
      if('BankAndEnt' === payChannel){
        defaultAccount = data[0]?.lessorAccountInfoDTOS.find(item=>belongCompany === item.lessorId)
          _this.voInfo.setValue('companyAccountAlias', defaultAccount.bankAccountAlias)
      }else if('ManualPayment' === payChannel){
          //如果是人工支付 只有一个账户 直接反显 多个显示空
         if( data[0]?.lessorAccountInfoDTOS&&data[0]?.lessorAccountInfoDTOS.length===1){
           _this.voInfo.setValue('companyAccountAlias', defaultAccount.bankAccountAlias);
          _this.voInfo.setValue('companyAccountBank', defaultAccount.bankName);
          _this.voInfo.setValue('companyAccountName', defaultAccount.bankAccountName);
          _this.voInfo.setValue('companyAccountNo', defaultAccount.accountNo);
          accountAliasChange(defaultAccount.bankAccountAlias)
         }else{
           _this.voInfo.setValue('companyAccountAlias', '');
          _this.voInfo.setValue('companyAccountBank', '');
          _this.voInfo.setValue('companyAccountName', '');
          _this.voInfo.setValue('companyAccountNo', '');

         }
      }
     // _this.voInfo.setValue('companyAccountAlias', defaultAccount.bankAccountAlias)

     }
    resolve()
  }).catch(e=>[
    reject(e)
  ])
  })
}

//默认初始化 公司主体 账户别名
const queryCompanyAccount = () => {
  _this.voInfo.setValue('companyAccountNo', '');
  _this.voInfo.setValue('companyAccountAlias', '');
  _this.voInfo.setValue('companyAccountBank', '');
  _this.voInfo.setValue('companyAccountName', '');
  return new Promise((resolve,reject)=>{
    _this.voInfo.invoke('queryCompanyAccountAlias', _this.voInfo.getData()).then((data) => {
      state.companyAccountAlias=data
      debugger;
      data.map(a=>{
      _this.voInfo.setItemDict('companyAccountAlias', () => a.lessorAccountInfoDTOS.map(item => {
      return {
        ...item,
        code: item.bankAccountAlias,
        name: item.bankAccountAlias
      }
      }))
     })
     const payChannel=_this.voInfo.getValue('payChannel')
     const belongCompany=_this.voInfo.getValue('belongCompany')
      let defaultAccount =data[0]?.lessorAccountInfoDTOS[0]
      if('BankAndEnt' === payChannel){
        defaultAccount = data[0]?.lessorAccountInfoDTOS.find(item=>belongCompany === item.lessorId)
          _this.voInfo.setValue('companyAccountAlias', defaultAccount?.bankAccountAlias)
        }else if('ManualPayment' === payChannel){
          //如果是人工支付 只有一个账户 直接反显 多个显示空
         if( data[0]?.lessorAccountInfoDTOS&&data[0]?.lessorAccountInfoDTOS?.length===1){
          _this.voInfo.setValue('companyAccountNo', defaultAccount?.accountNo);
          _this.voInfo.setValue('companyAccountAlias', defaultAccount?.bankAccountAlias);
          _this.voInfo.setValue('companyAccountBank', defaultAccount?.bankName);
          _this.voInfo.setValue('companyAccountName', defaultAccount?.bankAccountName);

         }else{
          _this.voInfo.setValue('companyAccountNo', '');
          _this.voInfo.setValue('companyAccountAlias', '');
          _this.voInfo.setValue('companyAccountBank', '');
          _this.voInfo.setValue('companyAccountName', '');

         }
        }

    resolve()
  }).catch(e=>[
    reject(e)
  ])
  })
}

const queryCustThirdInsurance = () => {
  return new Promise((resolve,reject)=>{
 
    _this.voInfo.invoke('queryCustThirdInsurance', _this.voInfo.getData()).then((data) => {

     _this.custInfo = data 

    if(!taskDefKey === 'insurance_payment_01'||attrs.readOnly){
    _this.voInfo.setItemDict('payerId', () =>[{code:_this.voInfo.getValue('payerId'),name:_this.voInfo.getValue('payer')}])
   
    resolve()
  }else{
    _this.voInfo.setItemDict('payerId', () => data.map(item => {
      return {
        ...item,
        code: item.payerId,
        name: item.payer
      }
    }))
    //如果为空的话设置默认值  太平洋财产保险有限公司上海分公司
    if (!_this.voInfo.getValue('payerId')) {
      const defaultPayer =  data.find(item=>item.isDefault);
      if(defaultPayer){
        _this.voInfo.setValue('payerId', defaultPayer.payerId);  
        signMethodChangeInit(defaultPayer.payerId);
        signMethodChange(defaultPayer.payerId);
      } 
      
                  
    }
    resolve()
  }
  })

  }).catch(e=>[
    reject(e)
  ])
    
};

const counterAccountNameChange = (value) => {
  return new Promise((resolve,reject)=>{
   const payerId=_this.voInfo.getValue("payerId")
   _this.custInfo.map(item => {
    if (payerId === item.payerId) {
      
      let accountInfoList = [];
      accountInfoList=item.accountInfoList
      accountInfoList.map(acc=>{
        if(acc.counterAccountName===value){
          _this.voInfo.setValue('counterAccountNo',acc.counterAccountNo)
          _this.voInfo.setValue('counterAccountBank',acc.counterAccountBank)
          _this.voInfo.setValue('counterAccountInterbankNo',acc.counterAccountInterbankNo)
          _this.voInfo.setValue('counterAccountBankType',acc.counterAccountBankType)

          _this.voInfo.setValue('counterAccountProvince',acc.counterAccountProvince)
          _this.voInfo.setValue('counterAccountCity',acc.counterAccountCity)


          return;
        }
      })
      resolve()
  }
  }) })

}

const signMethodChangeInit = (value) => {
  return new Promise((resolve,reject)=>{
   _this.custInfo.map(item => {
   

    if (value === item.payerId) {
      let accountInfoList = [];
      accountInfoList=item.accountInfoList
      _this.voInfo.setValue('payer',item.payer)
      const payAmt = _this.voInfo.getValue('payAmt');
      changeFundsUse(item.payer,payAmt);
      //将对方账户名称放入码值
      _this.voInfo.setItemDict('counterAccountName', () => accountInfoList.map(acc => {
      return {
        ...item,
        code: acc.counterAccountName,
        name: acc.counterAccountName
      }
    }))
      
    }
    resolve()
  }); 
  }).catch(e=>[
    reject(e)
  ])

}
const signMethodChange = (value) => {
  _this.voInfo.setValue('counterAccountName',null)
  _this.voInfo.setValue('counterAccountNo',null)
  _this.voInfo.setValue('counterAccountBank',null)
  _this.voInfo.setValue('counterAccountInterbankNo',null)

  return new Promise((resolve,reject)=>{
   _this.custInfo.map(item => {
    // _this.voInfo.setValue('payerId',value)


    if (value === item.payerId) {
      
      let accountInfoList = [];
      accountInfoList=item.accountInfoList
      _this.voInfo.setValue('payer',item.payer);
      const payAmt = _this.voInfo.getValue('payAmt');
      changeFundsUse(item.payer,payAmt);

      
      //将对方账户名称放入码值
      _this.voInfo.setItemDict('counterAccountName', () => accountInfoList.map(acc => {
      return {
        ...item,
        code: acc.counterAccountName,
        name: acc.counterAccountName
      }
    }))
    accountInfoList.map(acc=>{
        if(acc.isDefaultAccount==='Y'){
          _this.voInfo.setValue('counterAccountName',acc.counterAccountName)
          _this.voInfo.setValue('counterAccountNo',acc.counterAccountNo)
          _this.voInfo.setValue('counterAccountBank',acc.counterAccountBank)
          _this.voInfo.setValue('counterAccountInterbankNo',acc.counterAccountInterbankNo)
          _this.voInfo.setValue('counterAccountBankType',acc.counterAccountBankType)
          _this.voInfo.setValue('counterAccountProvince',acc.counterAccountProvince)
         _this.voInfo.setValue('counterAccountCity',acc.counterAccountCity)

        }
      })
    }
    resolve()
  }); 
  }).catch(e=>[
    reject(e)
  ])

}

const dataReady = (voInfo) => {
  _this.voInfo = voInfo
  //设置默认只
  // if(!_this.voInfo.getValue("belongCompany")){
  //    _this.voInfo.setValue("belongCompany", '1');
  // }

  //将对方账户字段置为弹窗
  if (!attrs.readOnly) {
      _this.voInfo.setItemSuffix('counterAccountName', () => {
    return (
        <DataTablePicker
          dataFormId="cust-BankAccounts"
          pageSize={10}
          params={{id: _this.voInfo.getValue("payerId")}}
          title = '请选择对方账户名'
          contextPath = 'cust'
          onOk={(e, row) => {
            row && _this.voInfo.setData({
                counterAccountNo: row.bankAccountNo,
                counterAccountBank: row.openingBank,
                counterAccountInterbankNo: row.interbankNumber,
                counterAccountBankType: row.bankType,
                counterAccountProvince: row.province,
                counterAccountCity: row.city,
                counterAccountName: row.accountName
            });
          }}
        />

      );
  });
    
  }

 

};
//提交
// const submit=()=>{
//   _this.voInfo.saveData().then((data) =>{
//     _this.voInfo.setValue('insurancePaymentId',data.insurancePaymentId)
//     _this.voInfo.invoke('submit',data).then((data) => {
//   })
//   })

// }
const handlePlusClick = () => {
  console.log(attrs);
  _this.$flexTabs.close(attrs.param.__id);
};
const deleteAll = () => {
  const selectedRow = _this.voInfo.getData();
  _this.$Modal.confirm({
    title: '删除确认',
    content: '您确定删除吗？删除后数据不可恢复！',
    onOk: () => {
      _this.voInfo.invoke('deleteInfo', selectedRow).then((data) => {
        handlePlusClick()
      })
    }
  });
}

const showProcessInfo = () => {
  const row = _this.voInfo.getData();
  BaseResolve.getWorkFlowProcAndTask('InsurancePayment', row.payDetailId, 'InsurancePayment').then(result => {
    const record = {
      ...result
    };

    _this.$flexTabs.open("保费支付页面", 'After/Insurance/Payment/InsurancePaymentProcessor', {
      record,
      payDetailId: props.payDetailId
    });
  });



}

 

const saveWithoutValidate = () => {
  return new Promise((resolve, reject) => {

    _this.voInfo.saveWithoutValidate().then((value) => {
      // _this.voInfo.setValue('payDetailId', value.payDetailId)
      resolve()
    })
  })


}

const saveAll = () => {
  return new Promise((resolve, reject) => {
  
    _this.voInfo.saveData().then((value) => {
        // _this.voInfo.setValue('payDetailId', value.payDetailId)
        resolve()
       }).catch(e=>{
        reject(e)
        

       })

  }) 


}

const render = () => {
  return (
    <div>
      <DetailInfo
          dataFormId="insurance-InsurancePaymentAddInfo"
          formReady={formReady}
          dataReady={dataReady}
          reading={attrs.readOnly}
          pageSize={20}
          contextPath={'after'}
          params={{
                  payDetailId: id
                }}
          saveMessageEnable={false}  
      />
    </div>
     
  )
}
 

defineExpose({
  saveAll,
  saveWithoutValidate
})
</script>

<style lang="less"></style>
