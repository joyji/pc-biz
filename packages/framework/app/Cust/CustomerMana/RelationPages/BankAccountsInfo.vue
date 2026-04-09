<template>
  <component :is='_renderBankAccountsInfo'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo} from "@amix/components"


let _this  = getCurrentInstance().proxy
const props = defineProps({
  param : Object
})


_this.id = null;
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
const formReady = (voInfo) => {
  _this.voInfo = voInfo
  let addressDict = _this.voInfo.getDictItems('regaddressdetail')
  console.log( addressDict.map(i=>removeThirdLevelChildren(i)));
  _this.voInfo.setItemDict('regaddressdetail',()=>{
   return  addressDict.map(i=>removeThirdLevelChildren(i))
  })
  _this.voInfo.setItemOnChange('regaddressdetail', changeCounterAccountCity);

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

// const changeCounterAccountCity = (value) => {
//   let province = _this.voInfo.getDictItems('regaddressdetail').find(i => i.children && i.children.find(c => c.code === value));
//   if (province) {
//     _this.voInfo.setValue('province', province.code)
//   } 
//   _this.voInfo.setValue('city', value)
// }

const changeCounterAccountCity = (value) => {
  console.log('province ======> '+ JSON.stringify(value))

  let province = _this.voInfo.getDictItems('regaddressdetail').find(i => (i.code === value) ||
      (i.children && i.children.find(c => c.code === value)));
  if (province) {
    _this.voInfo.setValue('province', province.code)
  }
  _this.voInfo.setValue('city', value)
}



const dataReady = (voInfo) => {
  _this.voInfo = voInfo
  if(props.param.isAdd === 'Y'){
    _this.voInfo.setValue("custId", props.param.custId)
    _this.voInfo.setValue('accountName', props.param.custName)
    if (0 === props.param.size) {
      _this.voInfo.setValue('isDefaultAccount', 'Y')
    } else {
      _this.voInfo.setValue('isDefaultAccount', 'N')
    }
  }
  _this.voInfo.setItemSuffix('openingBank', () => {
      return (
        <DataTablePicker
          dataFormId="common-bankLine"
          pageSize={10}
          dataReady={dataReady1}
          contextPath='config'
          formReady={(volist)=>volist.addTemplate([<div style={{color:'red'}}>若查询不到开户行信息，请联系系统管理员</div>])}
          openAdSearch={true}
          title = '请选择开户行信息'
          onOk={(e, row) => {
            row && _this.voInfo.setData({
              // bankType: row.bnknbr,//银行类型
              openingBank:row.whlnam,//开户行
              interbankNumber:row.brdnbr,//联行号
              // regaddressdetail:row.pvccod+'0000',//省
              regaddressdetail:row.ctycod,//省市
              province:row.pvccod,//省
              city:row.ctycod//市
            });
            // _this.voInfo.setItemBottomTip('regaddressdetail','省份：'+row.pvccod +'市区'+ row.ctycod)

          }}
        />
      );
    });
}
const getData =()=>{
  return _this.voInfo.getData();
}

const addSave = (cb) => {
  if (_this.voInfo.getValue('isDefaultAccount') === 'Y' && props.param.isAdd === 'Y') {
    _this.$openLoading('', 2000, { maxHeight: 'unset' })
    _this.voInfo.invoke('validateDefaultAccount', _this.voInfo.getData()).then(async(res) => {
      _this.$closeLoading()
      if (res) {
        _this.$Modal.confirm({
          title: '系统提示',
          content: `银行默认账户只能有一个，请确认是否将该账户设置为默认账户`,
          okText: '确定',
          cancelText: '取消',
          onOk: () => {
            _this.$openLoading('', 2000, { maxHeight: 'unset' })

            _this.voInfo.saveData((err, values) => {
              if (err) {
                _this.$Message.info(err.message)
              }
              cb(err, values)
              _this.$closeLoading()
            })
          }
        });
      } else {
        _this.$openLoading('', 2000, { maxHeight: 'unset' })

        _this.voInfo.saveData((err, values) => {
          if (err) {
            _this.$Message.info(err.message)
          }
          cb(err, values)
          _this.$closeLoading()
        })
      }
    }).catch(e=>{
      _this.$Message.error(e.message)
      _this.$closeLoading()

    })
  } else {
    _this.$openLoading('', 2000, { maxHeight: 'unset' })

    _this.voInfo.saveData((err, values) => {
      if (err) {
        _this.$Message.info(err.message)
      }
      cb(err, values)
      _this.$closeLoading()

    })
  }
}

const update = (cb) => {
  _this.voInfo.setValue("custId",props.param && props.param.custId)
  _this.voInfo.update((err, values) => {
    if (err) {
      _this.$Message.info(err.message)
    } else {
      // _this.$refresh()
    }
    cb(err, values)
  })
}

const _renderBankAccountsInfo = () => {
  return (
    <div>
      <DetailInfo
          dataFormId="cust-BankAccountsInfo"
          dataReady={dataReady}
          contextPath={'cust'}
          formReady={formReady}
          params={{
            id: props.param.id,
            custId:props.param.custId,
            isAdd:props.param.isAdd}}
      />
      
      </div>
      
  )
}
defineExpose({
  // 暴露方法供父组件调用
  addSave,
  getData
})
</script>
<style lang='less'>

</style>
