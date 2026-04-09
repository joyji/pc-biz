<template>
    <component :is='_renderBrand'></component>
</template>
  
<script lang="jsx" setup>
  
  import { DataTable, Fieldset, SelectMulti } from '@amix/components';
  import { onMounted, reactive } from 'vue';
  
  let _this  = getCurrentInstance().proxy
  const props = defineProps({
    id:{ 
        type:String,
        default:''
    },
    readOnly:Boolean
  })
  
  const state=reactive({
    BrandRating:[],
    brandRatingAllow:[],
    brandRatingForbid:[],
    equipmentTypeItems:[]
  })

  onMounted(()=>{
    //字典项
    _this.$rest.get('/dict/getDictByCode/ProdBrandEquipRating', null, null, 'config') .then(res => {
      if(res.code==='00000000'){
        state.BrandRating = res.data.items;
      }
    }).catch(err1 => {
    });
    //
    let param = {
        productId:props.id,
        accessType:'ALLOW'
    }
    _this.$rest.post('/product/access/brandRating',param) .then(res => {
        state.brandRatingAllow = res ? res.map(item=>item.brandRating) : [];
    }).catch(err1 => {
    });

    let param2 = {
        productId:props.id,
        accessType:'FORBID'
    }
    _this.$rest.post('/product/access/brandRating',param2).then(res => {
        state.brandRatingForbid = res ? res.map(item=>item.brandRating) : [];
    }).catch(err1 => {
    });
    // 设备类型
    _this.$rest.get('/brand/equipmentType/tree').then(data=>{
    state.equipmentTypeItems = data;
    })
  })
  // 暂存
  const tempSave = (cb) => {
    let param = {
        productId:props.id,
        accessType:'ALLOW',
        brandRatings:state.brandRatingAllow,
    }
    let param2 = {
        productId:props.id,
        accessType:'FORBID',
        brandRatings:state.brandRatingForbid,
    }
    return new Promise((resolve)=>{
        Promise.all([_this.$rest.post('/product/access/brandRating/save',param),
        _this.$rest.post('/product/access/brandRating/save',param2)]).then(res=>{
          resolve(true)
        }).catch(err=>{
            _this.$Message.error('品牌模块数据保存失败')})
            resolve(false)
        })
  }
  // 保存
  const save = () => {
    tempSave();
  }

  // 删除（准入品牌）
  const deleteBtn = (record) => {
    _this.$Modal.confirm({
    title: langData.base.appframe.common.deleteConfirm,
    content: langData.base.appframe.common.areYouSureToDelete,
    okText: langData.base.appframe.common.ok,
    cancelText: langData.base.appframe.common.cancel,
    onOk: () => {
        _this.volist.deleteRows([record]).then((res) => {
        if (!res) {
        _this.$Message.error("删除失败");
        }
    });
    }
    });
  }
  // 删除（禁用品牌）
  const deleteBtnForbid = (record) => {
    _this.$Modal.confirm({
    title: langData.base.appframe.common.deleteConfirm,
    content: langData.base.appframe.common.areYouSureToDelete,
    okText: langData.base.appframe.common.ok,
    cancelText: langData.base.appframe.common.cancel,
    onOk: () => {
    _this.volistForbid.deleteRows([record]).then((res) => {
        if (!res) {
          _this.$Message.error("删除失败");
        }
      });
    }
    });
  }

  const formReady = (volist) =>{
    _this.volist = volist;
    if(!props.readOnly){
      _this.volist.setColumnTemplate('operation', (text, record, i) => {
      return <div>
          <a onClick={() => deleteBtn(record)}>删除</a><br/>
      </div>;
      });
      _this.volist.addButton([{
        name: '添加',
        type: "primary",
        onClick: addAllow
      }])
    }
    // 设备分类
    _this.volist.setColumnTemplate('equipmentType', (text, record) => {
    return  <TreeSelect
        options={state.equipmentTypeItems} // 自定义数据的时候，可以使用这种方式导入
        nodeTitle={"name"}
        reading={true}
        disabled={true}
        nodeKey={"code"}
        value={record.equipmentType?.split(',') || []}
        item={{
          elementUIHint: {
            htmlStyle: JSON.stringify({width: '400px'}),
          },
        }}
        multiple={true}
        treeCheckable={false}
        treeDefaultExpandAll={true}
        // showCheckedStrategy={'SHOW_PARENT'}
        maxTagCount={3}
    ></TreeSelect>
    });
  }
  const formReadyForbid = (volist) =>{
    _this.volistForbid = volist;
    if(!props.readOnly){
      _this.volistForbid.setColumnTemplate('operation', (text, record, i) => {
      return <div>
          <a onClick={() => deleteBtnForbid(record)}>删除</a><br/>
      </div>;
      });
      _this.volistForbid.addButton([{
        name: '添加',
        type: "primary",
        onClick: addForbid
      }])
    }
    // 设备分类
    _this.volistForbid.setColumnTemplate('equipmentType', (text, record) => {
    return  <TreeSelect
        options={state.equipmentTypeItems} // 自定义数据的时候，可以使用这种方式导入
        nodeTitle={"name"}
        reading={true}
        disabled={true}
        nodeKey={"code"}
        value={record.equipmentType?.split(',') || []}
        item={{
          elementUIHint: {
            htmlStyle: JSON.stringify({width: '400px'}),
          },
        }}
        multiple={true}
        treeCheckable={false}
        treeDefaultExpandAll={true}
        // showCheckedStrategy={'SHOW_PARENT'}
        maxTagCount={3}
    ></TreeSelect>
    });
  }

  const addAllow = () => {
    const modalDataReady = (modalVolist) => {
        _this.modalVolist = modalVolist;
        _this.modalVolist.setColumnTemplate('equipmentType', (text, record) => {
    return  <TreeSelect
        options={state.equipmentTypeItems} // 自定义数据的时候，可以使用这种方式导入
        nodeTitle={"name"}
        reading={true}
        disabled={true}
        nodeKey={"code"}
        value={record.equipmentType?.split(',') || []}
        item={{
          elementUIHint: {
            htmlStyle: JSON.stringify({width: '400px'}),
          },
        }}
        multiple={true}
        treeCheckable={false}
        treeDefaultExpandAll={true}
        // showCheckedStrategy={'SHOW_PARENT'}
        maxTagCount={3}
    ></TreeSelect>
    });
    }
       
    _this.$openModal(<DataTable selectionType="multiple" majorKey={'brandCode'}   params={{productId:props.id,accessType:'ALLOW'}} dataReady={modalDataReady} dataFormId="product-BrandChoonseList"/>, {
    title: '请选择品牌',
    defaultButton: true,
    onOk: (modal, component, btn) => {
        const selectedRows = _this.modalVolist.getAllSelectedRows().length
          if (selectedRows<1) {
            _this.$Message.warn('请至少选择一条！'
          );
          return;
        }
        let data = _this.modalVolist.getAllSelectedRows().map(item=>{
            return {
                ...item,
                productId:props.id,
                accessType:'ALLOW'
            }
        });
        _this.volist.saveData(data).then(res=>{
            //console.log(res);
            modal.close();
            tableRefresh();
        });
    },
    onCancel(a, b) {
    }
  });
  }
  const addForbid = () => {
    const modalDataReady = (modalVolist) => {
        _this.modalVolist = modalVolist;
        _this.modalVolist.setColumnTemplate('equipmentType', (text, record) => {
    return  <TreeSelect
        options={state.equipmentTypeItems} // 自定义数据的时候，可以使用这种方式导入
        nodeTitle={"name"}
        reading={true}
        disabled={true}
        nodeKey={"code"}
        value={record.equipmentType?.split(',') || []}
        item={{
          elementUIHint: {
            htmlStyle: JSON.stringify({width: '400px'}),
          },
        }}
        multiple={true}
        treeCheckable={false}
        treeDefaultExpandAll={true}
        // showCheckedStrategy={'SHOW_PARENT'}
        maxTagCount={3}
    ></TreeSelect>
    });
    }
    _this.$openModal(<DataTable selectionType="multiple" majorKey={'brandCode'} params={{productId:props.id,accessType:'FORBID'}} dataReady={modalDataReady} dataFormId="product-BrandChoonseList"/>, {
    title: '请选择品牌',
    defaultButton: true,
    onOk: (modal, component, btn) => {
        const selectedRows = _this.modalVolist.getAllSelectedRows().length
          if (selectedRows<1) {
            _this.$Message.warn('请至少选择一条！'
          );
          return;
        }
        let data = _this.modalVolist.getAllSelectedRows().map(item=>{
            return {
                ...item,
                productId:props.id,
                accessType:'FORBID'
            }
        });
        _this.volist.saveData(data).then(res=>{
            //console.log(res);
            modal.close();
            tableRefresh();
        });
    },
    onCancel(a, b) {
    }
  });
  }
  const valueChange = (e,type) => {
    if(type === 'ALLOW'){
        state.brandRatingAllow = e;
    }else{
        state.brandRatingForbid = e;
    }
  } 
  const _renderBrand = () => {
    return (
       <Fieldset legend="品牌" tips='准入品牌的范围为通过方式一和方式二添加的并集，若两种方式都未配置，则准入品牌范围为所有已生效的品牌；禁用品牌的范围为通过方式一和方式二添加的并集，若两种方式都未配置，则禁用品牌范围为空；*校验时禁用范围优先于准入范围'>
            <div className="product-productBrand">
                <div>
                    <div className="product-productBrand-title">准入品牌</div>
                    <div className="product-productBrand-type">
                        方式一&nbsp;&nbsp;从品牌库选择
                    </div>
                    <div className="product-productBrand-table">
                        <DataTable                            
                            formReady={formReady}
                            dataFormId="product-BrandAccessList"
                            params={{productId:props.id,accessType:'ALLOW'}}
                            contextPath={'Prod'}
                        />
                    </div>
                    <div className="product-productBrand-type">
                        方式二&nbsp;&nbsp;启用品牌设备评级
                    </div>
                    <div className="product-productBrand-select">
                        <SelectMulti readOnly={props.readOnly} style={{width:'250px'}} value={state.brandRatingAllow} onChange={(str,e)=>valueChange(e,'ALLOW')} options={state.BrandRating}/>
                    </div>
                </div>
                <div>
                    <div className="product-productBrand-title">禁用品牌</div>
                    <div className="product-productBrand-type">
                        方式一&nbsp;&nbsp;从品牌库选择
                    </div>
                    <div className="product-productBrand-table">
                        <DataTable
                            noCard
                            formReady={formReadyForbid}
                            dataFormId="product-BrandAccessList"
                            params={{productId:props.id,accessType:'FORBID'}}
                            contextPath={'Prod'}
                        />
                    </div>
                    <div className="product-productBrand-type">
                        方式二&nbsp;&nbsp;启用品牌设备评级
                    </div>
                    <div className="product-productBrand-select">
                        <SelectMulti readOnly={props.readOnly} style={{width:'250px'}} value={state.brandRatingForbid} onChange={(str,e)=>valueChange(e,'FORBID')} options={state.BrandRating}/>
                    </div>
                </div>
            </div>
       </Fieldset>
    )
  }
  const tableRefresh = () => {
    _this.volist.refresh();
    _this.volistForbid.refresh();
  };

  defineExpose({
    // 暴露方法供父组件调用
   tempSave,save
  })
  </script>
  <style lang='less'>
  @import url('./style/index.less');

  .product-productBrand-title{padding: 16px 0 0 0;}

  .product-productBrand-table {
    // margin: 0 !important;
    .ro-data-table-buttons-common{padding: 0 !important;}
    .ro-data-table-common{padding: 0 !important;}
  }
  </style>
  