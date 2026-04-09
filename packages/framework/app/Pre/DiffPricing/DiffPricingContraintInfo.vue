 <template>
  <component :is='_renderDiffPricingContraintInfo'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo, Notify, rest} from "@amix/components"


let _this  = getCurrentInstance().proxy
const props = defineProps(['id','readOnly'])

const state = reactive({
  businessDirectionMajor: {},
  businessDirectionMinor: {},
  businessDirectionSub: {}
})


const dataReady = (voInfo) => {
  _this.voInfo = voInfo
  state.businessDirectionMinorDictItems = _this.voInfo.getDictItems('businessDirectionMinor');
}

const formReady = (voInfo) => {
  _this.voInfo = voInfo
  _this.voInfo.setValue('financingDurationStart',[_this.voInfo.getValue('financingDurationStart'),_this.voInfo.getValue('financingDurationEnd')])
  _this.voInfo.setItemTemplate('financingDurationStart',(text)=>{
    return <div style={{display:'flex'}}>
      <NumberRangeInput value={text} readOnly={props.readOnly} onChange={(e)=>setValueChange(e)}/>
    </div>
  })
  //过滤省份码值
  let province = _this.voInfo.getDictItems('provinces').filter(p =>p.code.endsWith('0000') );
_this.voInfo.setItemDict('provinces',province);
  _this.businessDirectionMajor = _this.voInfo.getDictItems('businessDirectionMajor');
  _this.businessDirectionMajor = _this.businessDirectionMajor.filter(p => (p.code =='02' ||p.code =='01') );
  _this.voInfo.setItemDict('businessDirectionMajor',_this.businessDirectionMajor);
  //过滤小类初始值
  _this.businessDirectionMinor = _this.voInfo.getDictItems('businessDirectionMinor');
  let businessDirectionMajorValue = _this.voInfo.getValue('businessDirectionMajor');
  const minorFileMinor = [];
  businessDirectionMajorValue && businessDirectionMajorValue.split(',').map(item => {
    minorFileMinor.push(item);
  });
  const minorFileMinorResult = [];
  _this.businessDirectionMinor.filter((item) => {
      //去除不要的  0110	消费医疗 0111	严肃医疗 0112	科医融
      return !['0110','0111','0112'].contains(item.code);
  }).map(item => {
      for(const k in minorFileMinor){
        if (startWith(item.sortCode,minorFileMinor[k])){
          minorFileMinorResult.push(item);
          break;
        }
      }
    })
  _this.voInfo.setItemDict('businessDirectionMinor',minorFileMinorResult);

  //过滤细分的值
  _this.businessDirectionSub = _this.voInfo.getDictItems('businessDirectionSub');
  let businessDirectionMinorValue = _this.voInfo.getValue('businessDirectionMinor');
  const items = [];

  businessDirectionMinorValue && businessDirectionMinorValue.split(',').map(item => {
    items.push(item);
  });

  const subFileMinor = [];
  _this.businessDirectionSub.filter((item) => {
    //去除不要的  010902	创新 010903	产康 010904	小微个人 010905	检测机构 010906	民营综合 010907	非检测机构
    return !['010902','010903','010904','010905','010906','010907'].contains(item.code);
  }).map(item => {
    for(const k in items){
      if (startWith(item.sortCode,items[k])){
        subFileMinor.push(item);
        break;
      }
    }
  })
  _this.voInfo.setItemDict('businessDirectionSub',subFileMinor);

  _this.voInfo.setItemOnChange('businessDirectionMajor', (val) => businessDirectionMajorOnChange(val));
  _this.voInfo.setItemOnChange('businessDirectionMinor', (val) => businessDirectionMinorOnChange(val));
  
  _this.voInfo.setItemOnChange('scenePricingBasePrice', (val) => scenePricingBasePriceOnChange(val));
  _this.voInfo.setItemOnChange('irr', (val) => irrOnChange(val));
  _this.voInfo.setItemOnChange('irrSecond', (val) => irrSecondOnChange(val));
  _this.voInfo.setItemOnChange('irrThird', (val) => irrThirdOnChange(val));
  _this.voInfo.setItemOnChange('irrFourth', (val) => irrFourthOnChange(val));
  const options = [
    { code: 'Y', name: '是' },
    { code: 'N', name: '否' }
  ]
  _this.voInfo.setItemTemplate('supplierInterest',(text, record, i) => {
    return (<RadioBox disabled={props.readOnly}
                      options={options}
                      optionName="name"
                      optionField="code"
                      value={_this.voInfo.getValue('supplierInterest')}
                      enableCancel={true}
                      onclick ={(e) => valueClear(e)}
    />)
  });

}

const valueClear =(e) =>{
  _this.voInfo.setValue('supplierInterest',null);
}

const scenePricingBasePriceOnChange = (value) => {
  if(value > 0) return
  _this.voInfo.setValue('scenePricingBasePrice', Math.abs(value)); 
}

const irrOnChange = (value) => {
  if(value > 0) return
  _this.voInfo.setValue('irr', Math.abs(value)); 
}
const irrSecondOnChange = (value) => {
  if(value > 0) return
  _this.voInfo.setValue('irrSecond', Math.abs(value)); 
}

const irrThirdOnChange = (value) => {
  if(value > 0) return
  _this.voInfo.setValue('irrThird', Math.abs(value)); 
}
const irrFourthOnChange = (value) => {
  if(value > 0) return
  _this.voInfo.setValue('irrFourth', Math.abs(value)); 
}

const businessDirectionMajorOnChange = (value) => {
  _this.voInfo.setValue('businessDirectionMinor', undefined);
  const items = [];
  for(const dict in _this.businessDirectionMajor){
    value.split(',').map(item => {
      if (item === _this.businessDirectionMajor[dict].code){
        items.push(_this.businessDirectionMajor[dict].sortCode)
      }
    })
  }
  const fileMinor = [];
  _this.businessDirectionMinor.filter((item) => {
    //去除不要的  0110	消费医疗 0111	严肃医疗 0112	科医融
    return !['0110','0111','0112'].contains(item.code);
  }).map(item => {
    for(const k in items){
      if (startWith(item.sortCode,items[k])){
        fileMinor.push(item);
        break;
      }
    }
  })
  _this.voInfo.setItemDict('businessDirectionMinor',fileMinor);

}
const businessDirectionMinorOnChange = (value) => {
  _this.voInfo.setValue('businessDirectionSub', undefined);
  const items = [];
  for(const dict in _this.businessDirectionMinor){
    value && value.split(',').map(item => {
      if (item === _this.businessDirectionMinor[dict].code){
        items.push(_this.businessDirectionMinor[dict].sortCode)
      }
    })
  }
  const fileMinor = [];
  _this.businessDirectionSub.filter((item) => {
    //去除不要的  010902	创新 010903	产康 010904	小微个人 010905	检测机构 010906	民营综合 010907	非检测机构
    return !['010902','010903','010904','010905','010906','010907'].contains(item.code);
  }).map(item => {
    for(const k in items){
      if (startWith(item.sortCode,items[k])){
        fileMinor.push(item);
        break;
      }
    }
  })
  _this.voInfo.setItemDict('businessDirectionSub',fileMinor);
}

const startWith = (str1,str2) => {
  return str1.substr(0,str2.length) === str2
}

const setValueChange = (e) => {
  if (e && e.length === 2){
    _this.voInfo.setValue('financingDurationStart',e[0])
    _this.voInfo.setValue('financingDurationEnd',e[1])
  }
}

const saveDiffPricingContraintInfo = (cb) => {
    setValueChange(_this.voInfo.getValue('financingDurationStart'))
    return new Promise((resolve, reject) => {
      _this.voInfo.validate(error => {
        if (!error || error.errorFields.length === 0) {
          _this.voInfo.saveData((err, values) => {
            if (err) {
              reject({passed: false, message: '约束信息保存失败'})
            } else {
              // _this.$refresh()
              resolve({passed: true})
            }
          }).catch(err => {
            if(err){
              reject({passed: false, message: err.message || '约束信息保存失败'})
            }else{
              reject({passed: false, message: '约束信息保存失败'})
            }
          })
        }else{
          _this.$Message.error('请完善信息后提交');
        }
      });
    });
}


const saveDiffPricingContraintInfoWithOutValidate = (cb) => {
    setValueChange(_this.voInfo.getValue('financingDurationStart'))
    return new Promise((resolve, reject) => {
       _this.voInfo.saveWithoutValidate();
       resolve({passed: true})
    });
}

const _renderDiffPricingContraintInfo = () => {
  return (
      <DetailInfo
          dataFormId="diffpricing-DiffPricingContraintInfo"
          dataReady={dataReady}
          formReady={formReady}
          saveMessageEnable={false}
          params={{id: props.id}}
          reading={props.readOnly}
          contextPath={'pre'}
      />
  )
}
defineExpose({
  // 暴露方法供父组件调用
  saveDiffPricingContraintInfo,
  saveDiffPricingContraintInfoWithOutValidate
})
</script>
<style lang='less'>

</style>
