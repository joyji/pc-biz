<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import dayjs from 'dayjs';
import ContractAssetChangeEquipListSupplier from './ContractAssetChangeEquipListSupplier';


const _this = getCurrentInstance().proxy;

const props = defineProps(['equipId', 'newContractApplyId', 'baseInfoRef']);

const state = reactive({});

const formReady = async (voInfo) => {
  _this.voInfo = voInfo;
  // 设备编号
  _this.voInfo.setItemSuffix('equipmentCode', () => {
    return (
      <DataTablePicker
        // dataFormId="equip-credit_pick_equip_equip_List"
        dataFormId="equip-assetchange_credit_pick_equip_equip_List"
        params={{}}
        contextPath="prod"
        selectionType={"single"}
        pageSize={10}
        width={"66.4%"}
        title='请选择设备'
        onOk={(e, row) => {
          if (row && row.medDeviceRegEndDate) {
            const date = dayjs(new Date()).add(30,'d');
            const medDeviceRegEndDate = new Date(row.medDeviceRegEndDate);
            if (medDeviceRegEndDate<date) {
              _this.$Message.info('设备已过期/30天内过期，请确认！');
            }
          }
          row && _this.voInfo.setData({
            equipmentCode: row.equipCode, // 设备编号
            equipmentName: row.equipName, // 设备名称 租赁物名称
            equipmentShortName: row.shortName, // 租赁物简称
            equipType :row.classifyLevelTwo, // 租赁物类型
            model:row.equipModel, // 规格型号
            deviceRegistrationNo:row.medDeviceRegCode, // 医疗器械注册证号
            producerId:row.manufacturerId, // 生产商ID
            producerName:row.manufacturerName, // 生产商
            brandName:row.brandName, // 品牌
            brandId:row.brandCode, // 品牌编号
            isNeedAuthorization:row.isDealerAuthCert, // 是否需获取授权书
            priceLowerLimit: row.priceLowerLimit, // 价格下限
            priceUpperLimit: row.priceUpperLimit, // 价格上限
          });
          if (!isNullUndefined(_this.voInfo.getValue('unitPrice'))){
              setIsExceedPriceLimit(_this.voInfo.getValue('unitPrice'))
          }
          setEquipmentReadonly(row);
        }}
      />
    )
  });
  // 生产商 producerName
  _this.voInfo.setItemSuffix('producerName', () => {
    return (
      <DataTablePicker
        // dataFormId="credit-pickCustEnt"
        dataFormId="bigleaseafterassetchange-BigLeaseAfterAssetChange_LegalPersonBasicList"
        params={{}}
        selectionType={"single"}
        pageSize={10}
        title = '请选择生产商'
        width={"66.4%"}
        // contextPath={"pre"}
        contextPath={"cust"}
        onOk={(e, row) => {
          if(row){
            _this.voInfo.setData({
              producerId:row.id, // 生产商ID
              producerName:row.custName, // 生产商
            });
          }
        }}
      />
    );
  });

  // 设备卖方 equipSeller
  _this.voInfo.setItemSuffix('equipSeller', () => {
    return (
      <DataTablePicker
        // dataFormId="credit-pickCustEnt"
        dataFormId="bigleaseafterassetchange-BigLeaseAfterAssetChange_LegalPersonBasicList"
        params={{}}
        selectionType={"single"}
        pageSize={10}
        contextPath={"cust"}
        title='请选择设备卖方'
        width={"66.4%"}
        onOk={(e, row) => {
          if (row) {
            _this.voInfo.setData({
              equipSellerId: row.id,
              equipSeller: row.custName,
            });
          }
        }}
      />
    );
  });
  // 品牌 brandName
  _this.voInfo.setItemSuffix('brandName', () => {
    return (
      <DataTablePicker
          dataFormId="brand-credit_pick_BrandList"
        //  dataFormId="bigleaseafterassetchange-BigLeaseAfterAssetChange_LegalPersonBasicList"
        params={{}}
        selectionType={"single"}
        pageSize={10}
        contextPath="prod"
        title = '请选择品牌'
        width={"66.4%"}
        onOk={(e, row) => {
          if(row){
            _this.voInfo.setData({
              brandName :row.brandName,
              brandId :row.brandCode,
            });
          }
        }}
      />
    );
  });
  // 购买总价（元）buyTotalPrice  购买总价（元）=购买单价（元）buyUnitPrice*数量quantity；
  _this.voInfo.setItemOnChange('buyUnitPrice', (v) => {
    _this.voInfo.setValue('buyTotalPrice', v * _this.voInfo.getValue('quantity'));
    calPrice();
  });
  _this.voInfo.setItemOnChange('quantity', (v) => {
    _this.voInfo.setValue('totalPrice', v * _this.voInfo.getValue('unitPrice'));
    _this.voInfo.setValue('buyTotalPrice', v * _this.voInfo.getValue('buyUnitPrice'));
    calPrice();
  });
  // 交付时间填写方式 deliveryTimeWay 直租时，该字段必填； 具体交货日期 date  付款后交货天数 days
  const baseInfoVoInfo = props.baseInfoRef.value._this.voInfo;
  const bizTypeGroupV = baseInfoVoInfo && baseInfoVoInfo.getValue('bizTypeGroup');

  _this.voInfo.setItemRequired('deliveryTimeWay', bizTypeGroupV === 1 || bizTypeGroupV === 4);
  // 质量保证期（月） warrantyPeriod 业务类型为直租，该字段必输，否则非必输；
  _this.voInfo.setItemRequired('warrantyPeriod', bizTypeGroupV === 1 || bizTypeGroupV === 4);
  // 是否提供远程服务 isProvideLongService 业务类型为直租，该字段必输，否则非必输
  _this.voInfo.setItemRequired('isProvideLongService', bizTypeGroupV === 1 || bizTypeGroupV === 4);
  // 是否提供锁机服务 isProvideLockService 若业务类型为直租，该字段必输，否则非必输
  _this.voInfo.setItemRequired('isProvideLockService', bizTypeGroupV === 1 || bizTypeGroupV === 4);
  // 国产/进口设备 equipmentSource  若业务类型为直租，该字段必输，否则非必输
  _this.voInfo.setItemRequired('equipmentSource', bizTypeGroupV === 1 || bizTypeGroupV === 4);
  // 日期节点 dateNode （1）若交付时间填写方式=具体交货日期，“日期节点“可录入，必输，需限制大于等于当前日期；（2）若交付时间填写方式=付款后交货天数，该字段只读，非必输；
  // 时间节点 timeNode （1）若交付时间填写方式=具体交货日期，该字段只读，非必输； （2）若交付时间填写方式=付款后交货天数，该字段可录入，必输，限制正整数；
  _this.voInfo.setItemOnChange('deliveryTimeWay', (v) => {
    deliveryTimeWayChange();
    wayTimeChange();
  });
  //①	若【品牌编号】字段为空时，系统自动根据输入的品牌名称精准匹配【品牌管理功能-品牌名称字段】，若完全一致，则自动回填项目授信-租赁物中品牌编号字段为匹配的品牌库中对应字段。
  //②	以上匹配执行完成后，继续校验当【租赁物类型不为空】且【品牌编号不为空】时，系统自动带出系统中当前品牌设备评级。
  _this.voInfo.setItemOnChange('brandName', (brandName) => {
      brandName && _this.$rest.get(`/brand/getBrandByName/${brandName}`, {}, {}, 'prod').then(res => {
        if (res && res.code === '00000000') {
          _this.voInfo.setValue('brandId', res?.data?.brandCode);
          if (res?.data?.brandCode === null || res?.data?.brandCode === undefined) {
            _this.voInfo.setValue('brandEquipRating', null);
          }
          const equipType = _this.voInfo.getValue('equipType');
          if (res?.data?.brandCode != null && equipType != null) {
            _this.$rest.get(`/brand/getBrandEquipRatingByCodeAndTypeQD/${res?.data?.brandCode}/${equipType}`, {}, {}, 'prod').then((res)=>{
              _this.voInfo.setValue('brandEquipRating', res?.data);
            })
          }
        }
      })
    if (brandName === null || brandName === undefined) {
      _this.voInfo.setValue('brandEquipRating', null);
      _this.voInfo.setValue('brandId', null);
    }
  });
  _this.voInfo.setItemOnChange('equipType', (equipType) => {
    const brandId = _this.voInfo.getValue('brandId');
    if (brandId != null && equipType != null && equipType!=='300000') {
      _this.$rest.get(`/brand/getBrandEquipRatingByCodeAndTypeQD/${brandId}/${equipType}`, {}, {}, 'prod').then((res)=>{
        _this.voInfo.setValue('brandEquipRating', res?.data);
      })
    }
    if (equipType === null || equipType === undefined || equipType ==='300000') {
      _this.voInfo.setValue('brandEquipRating', null);
    }
  });

  // 日期节点 dateNode 需限制大于等于当前日期
  _this.voInfo.setItemTemplate('dateNode', (text, record, i) => {
    return (
      <DatePicker
        disabledDate={disabledDate}
        value={text}
        onChange={wayTimeChange}
      />
    )
  });
  // 购买时间 buyTime 限制小于等于当前日期
  _this.voInfo.setItemTemplate('buyTime', (text, record, i) => {
    return (
      <DatePicker
        disabledDate={disabledDateMin}
        value={text}
      />
    )
  });
  _this.voInfo.setItemOnChange('buyTime', (v) => {
    // 折扣系数 discountFactor 根据购买时间自动反显，购买时间1年以内，反显“1”，购买时间3年以内，反显“0.9”，购买时间超过3年，反显“0.7”；
    buyTimeChange();
  });
  // 折扣系数 discountFactor 根据购买时间自动反显，购买时间1年以内，反显“1”，购买时间3年以内，反显“0.9”，购买时间超过3年，反显“0.7”；
  buyTimeChange();
  // 折扣系数 discountFactor
  _this.voInfo.setItemOnChange('discountFactor', (v) => {
    calPrice();
  });
  // 交付方式 deliveryWay =全部、时间节点 timeNode =3，则交付时间 deliveryTime=买方支付【全部】设备购买价款后【3】日内”；
  _this.voInfo.setItemOnChange('deliveryWay', (v) => {
    wayTimeChange();
  });
  _this.voInfo.setItemOnChange('timeNode', (v) => {
    wayTimeChange();
  });
  // 单价（RMB) unitPrice  当前录入单价<设备的价格下限，是否超价格上下限反显为“超下限”；若单价>设备价格上限，反显为“超上限”；单价在价格的区间内，反显为“否”
  _this.voInfo.setItemOnChange('unitPrice', (v) => {
    // 总价（RMB） totalPrice 总价（元）=单价（元）unitPrice*数量quantity；
    _this.voInfo.setValue('totalPrice', v * _this.voInfo.getValue('quantity'));
    setIsExceedPriceLimit(v);
  });
  _this.voInfo.getValue('unitPrice') && setIsExceedPriceLimit(_this.voInfo.getValue('unitPrice'));
  
  const equipmentCodeV = _this.voInfo.getValue('equipmentCode'); // 设备编号
  setEquipmentReadonly(equipmentCodeV);
  // 校验
  _this.voInfo.addValidate('amtPositive', (value, object) => {
    return new Promise((resolve, reject) => {
      if (value==null|| parseFloat(value) > 0) {
        resolve({passed:true})
      }else{
        resolve({
          passed: false,
          message: '必须为正数'
        })
        
      }
    })
  });
  // unit 单位
  const unitV = _this.voInfo.getValue('unit');
  if (!unitV) _this.voInfo.setValue('unit', '台');
}

// 是否超价格上下限 设置值
const setIsExceedPriceLimit = (v) => {
  const priceLowerLimitV = _this.voInfo.getValue('priceLowerLimit');
  const priceUpperLimitV = _this.voInfo.getValue('priceUpperLimit');
  if (!isNullUndefined(priceLowerLimitV) && v < priceLowerLimitV) _this.voInfo.setValue('isExceedPriceLimit', 'low');
  if (!isNullUndefined(priceUpperLimitV) && v > priceUpperLimitV) _this.voInfo.setValue('isExceedPriceLimit', 'upper');
  if (!isNullUndefined(priceLowerLimitV) && !isNullUndefined(priceUpperLimitV) && v >= priceLowerLimitV && v <= priceUpperLimitV) 
    _this.voInfo.setValue('isExceedPriceLimit', 'none');
}

// 判断是否是null 或者 undefined
const isNullUndefined = (v) => {
  return v === null || v === undefined;
}

const dataReady = () => {
  deliveryTimeWayChange();
  // bizDirectionBig，只有这个字段为01的时候才展示医疗器械注册证号 deviceRegistrationNo、是否需获取授权书 isNeedAuthorization
  const baseInfoVoInfo = props.baseInfoRef.value._this.voInfo;
  const bizDirectionBigV = baseInfoVoInfo && baseInfoVoInfo.getValue('bizDirectionBig');
  _this.voInfo.setItemVisible('deviceRegistrationNo', bizDirectionBigV === '01');
  _this.voInfo.setItemVisible('isNeedAuthorization', bizDirectionBigV === '01');
}

// 选择设备 不允许修改
const setEquipmentReadonly = (v) => {
  // 选择设备 带出的租赁物类型 不允许修改
  v && _this.voInfo.setValueReadonly('equipType', true);
  // 选择设备 带出的型号 不允许修改
  v && _this.voInfo.setValueReadonly('model', true);
  // 选择设备 带出的设备名称 租赁物名称 不允许修改
  v && _this.voInfo.setValueReadonly('equipmentName', true);
  // 选择设备 带出的品牌  不允许修改
  v && _this.voInfo.setValueReadonly('brandName', true);
  v && _this.voInfo.removeItemSuffix('brandName');
  // 选择设备 带出的生产商  不允许修改
  v && _this.voInfo.setValueReadonly('producerName', true);
  v && _this.voInfo.removeItemSuffix('producerName');
}

// 设置不可选的日期
const disabledDate = (current) => {
  const datastamp = current.toDate(); // 当前日期
  const start = dayjs().startOf('day').valueOf();
  if (datastamp >= start ) return false // 可选
  return true // 不可选
}

const disabledDateMin  = (current) => {
  const datastamp = current.toDate(); // 当前日期
  const start = dayjs().endOf('day').valueOf();
  if (datastamp <= start ) return false // 可选
  return true // 不可选
}

const deliveryTimeWayChange = () => {
  const deliveryTimeWayV = _this.voInfo.getValue('deliveryTimeWay');
  // 日期节点 dateNode
  _this.voInfo.setValueReadonly('dateNode', deliveryTimeWayV === 'days');
  _this.voInfo.setItemRequired('dateNode', deliveryTimeWayV === 'date');
  // 时间节点 timeNode
  _this.voInfo.setValueReadonly('timeNode', deliveryTimeWayV === 'date');
  _this.voInfo.setItemRequired('timeNode', deliveryTimeWayV === 'days');
  // 若交付时间填写方式=具体交货日期，交付方式只读，非必输； 若交付时间填写方式=付款后交货天数，交付方式可录入，必输；
  _this.voInfo.setItemRequired('deliveryWay', deliveryTimeWayV === 'days');
  _this.voInfo.setValueReadonly('deliveryWay', deliveryTimeWayV === 'date');
  nextTick(() => {
    _this.voInfo.validateItem('dateNode');
    _this.voInfo.validateItem('dateNode');
    _this.voInfo.validateItem('deliveryWay');
  });
}

const wayTimeChange = () => {
  // 交付方式 deliveryWay 第一笔 first  全部 all
  // 交付时间填写方式 deliveryTimeWay 具体交货日期 date  付款后交货天数 days
  // 日期节点 dateNode
  // 时间节点 timeNode
  // 1、【交付时间填写方式=具体交货日期】且录入【日期节点】：交付时间=”交付时间+前“
  // 2、【交付时间填写方式=付款后交货天数】、且录入【交付方式】、且录入【时间节点（天数）】：买方支付【交付方式】设备购买价款后【时间节点】日内
  const deliveryWayV = _this.voInfo.getValue('deliveryWay');
  const deliveryTimeWayV = _this.voInfo.getValue('deliveryTimeWay');
  const dateNodeV = _this.voInfo.getValue('dateNode');
  const timeNodeV = _this.voInfo.getValue('timeNode');
  if (deliveryTimeWayV === 'date') {
    _this.voInfo.setValue('deliveryTime', dateNodeV ? dayjs(dateNodeV).format('YYYY-MM-DD') + '前' : '');
  } else {
    _this.voInfo.setValue('deliveryTime', (deliveryWayV && timeNodeV) ? ('买方支付【' + (deliveryWayV === 'all' ? '全部' : '第一笔') + '】设备购买价款后【'+timeNodeV+'】日内') : '');
  }
}

const buyTimeChange = () => {
  const buyTimeV = _this.voInfo.getValue('buyTime');
  if (buyTimeV) {
    // 折扣系数 discountFactor 根据购买时间自动反显，购买时间1年以内，反显“1”，购买时间3年以内，反显“0.9”，购买时间超过3年，反显“0.7”；
    const monthsDiff = dayjs().diff(dayjs(buyTimeV), 'months');
    let n;
    if (monthsDiff <= 12) {
      n = 1;
    } else if (monthsDiff > 12 && monthsDiff <= 36) {
      n = 0.9;
    } else if (monthsDiff > 36) {
      n = 0.7;
    }
    n && !_this.voInfo.getValue('discountFactor') && _this.voInfo.setValue('discountFactor', n);
    calPrice()
  }
}

const calPrice = () => {
  const buyUnitPriceV = _this.voInfo.getValue('buyUnitPrice'); // 购买单价
  const buyTotalPriceV = _this.voInfo.getValue('buyTotalPrice'); // 购买总价
  const discountFactorV = _this.voInfo.getValue('discountFactor'); // 折扣系数
  // 折后单价 discountedUnitPrice  =购买单价 buyUnitPrice*折扣系数 discountFactor
  // 折后总价 discountedTotlePrice =购买总价 buyTotalPrice*折扣系数 discountFactor
  _this.voInfo.setValue('discountedUnitPrice', buyUnitPriceV * discountFactorV);
  _this.voInfo.setValue('discountedTotlePrice', buyTotalPriceV * discountFactorV);
}

const showSupplierList = () => {
  _this.modal = _this.$openModal(<ContractAssetChangeEquipListSupplier showSupplierListSetData={showSupplierListSetData} />, {
      title: '请选择供应商',
      width:'66.4%',
      defaultButton: true,
      onOk(modal, component, btn) {
        component.save();
      },
      onCancel(a, b) {
        // 处理取消按钮的点击事件
      }
    }
  );
}

const showSupplierListSetData = (data) => {
  if (data) {
    _this.voInfo.setData({
      supplierId: data.suppId,
      supplierName: data.suppName,
      supplierRating: data.supplierRating
    });
    _this.modal.close();
  }
}

const save = () => {
  return new Promise((resolve, reject) => {
    const dateNodeV = _this.voInfo.getValue('dateNode'); // 日期节点
    if (dateNodeV) _this.voInfo.setValue('dateNode', dateNodeV.split(' ')[0]);
    nextTick(() => {
      _this.voInfo.saveData(null, {newContractApplyId: props.newContractApplyId}).then(res => {
        resolve && resolve(res);
      }).catch(e => {
        _this.$Message.error(e.message);
        reject && reject(e);
      });
    });
  });
}

const render = () => {
  // 业务类型 bizTypeGroup  1、4代表直租、形回 2、3的时候用新的模板Back，其他的时候用旧的
  const baseInfoVoInfo = props.baseInfoRef.value._this.voInfo;
  const bizTypeGroupV = baseInfoVoInfo && baseInfoVoInfo.getValue('bizTypeGroup');
  return (
    <div class="contractAssetChangeEquipInfo">
      <DetailInfo
        dataFormId={[2, 3].includes(bizTypeGroupV) ? 'assetchange-ContractAssetChangeEquipLeaseBackInfo' : 'assetchange-ContractAssetChangeEquipInfo'}
        formReady={formReady}
        dataReady={dataReady}
        saveMessageEnable={false}
        contextPath="after"
        params={{equipId: props.equipId,newContractApplyId:props.newContractApplyId}}
      />
    </div>
  )
}

defineExpose({
  save
})
</script>
