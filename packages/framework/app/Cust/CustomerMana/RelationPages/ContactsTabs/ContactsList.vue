<template>
  <component :is='_renderContactsInfo'></component>
</template>

<script lang="jsx" setup>

import {reactive} from 'vue';
import ContactsInfo from './ContactsInfo.vue'
import { readonly } from 'vue';
import {cache} from '@amix/tools';

let _this  = getCurrentInstance().proxy
let insThis = {}
const props = defineProps({
  param : Object,
  contextPath:String,
  //是否隐藏查看详情
  hideToDetail: Boolean
})

const state = reactive({
})
const formReady = (voList) => {
  insThis.voList = voList
  if(props.param.readOnly){
    if(!props.hideToDetail){
      insThis.voList.addButton([
      {
      selectBind: true,
      name: '查看详情',
      onClick: todetail
    }
    ])
    }
  }else{
    //页面可编辑状态时，仅签约人标志和小程序查询权限可编辑。
    insThis.voList.setColumnsEditMode(['signatoryFlag','isMiniprogramAllowed']);
    const buttons=[]
    buttons.push(
      ...[
      {
      type: 'primary',
      name: '新增',
      onClick: add
    },
    {
      selectBind: true,
      type: 'primary',
      name: '修改',
      onClick: updateRow
    }
    ,
    {
      selectBind: true,
      type: 'primary',
      name: '删除',
      onClick: handleDelete
    }
    ]
    )
    if(!props.hideToDetail){
      buttons.push(
        {
      selectBind: true,
      name: '查看详情',
      onClick: todetail
    }
      )
    }
    insThis.voList.addButton(buttons)
  }
}
const dataReady = (voList) => {
  insThis.voList = voList
  if (props.param.customerType === 'third') {
    insThis.voList.setColumnVisible("telephone",false);
    insThis.voList.setColumnVisible("isMainContacts",false);
    insThis.voList.setColumnVisible("isRepayContacts",false);
    insThis.voList.setColumnVisible("signatoryFlag",false);
    insThis.voList.setColumnVisible("isMiniprogramAllowed",false);
    insThis.voList.setColumnVisible("resultTwo",false);
    insThis.voList.setColumnVisible("resultThree",false);
    insThis.voList.setColumnVisible("resultThree",false);
  }

  if (props.param.customerType === 'ind') {
    insThis.voList.setColumnVisible("telephone",false);
    insThis.voList.setColumnVisible("position",false);
    insThis.voList.setColumnVisible("signatoryFlag",false);
    insThis.voList.setColumnVisible("isMiniprogramAllowed",false);
    insThis.voList.setColumnVisible("resultTwo",false);
    insThis.voList.setColumnVisible("resultThree",false);
    insThis.voList.setColumnVisible("isRecipient",false);
  }

  if (props.param.customerType === 'ent') {
    insThis.voList.setColumnVisible("position",false);
    insThis.voList.setColumnVisible("contactsStatus",false);
  }
};
//监听table值改变事件
const tableOnChange = (record,code) => {
  if (record.contactsStatus === 'Abandoned') {
    _this.$Message.error('废弃状态的联系人信息，不可修改或删除');
    return;
  }

  let signatoryFlagFlag = '';
  let signatoryFlagId = ''
  insThis.voList.getData().forEach( row => {
    if (record.contactsId !== row.contactsId && row.signatoryFlag === 'Default') {
      signatoryFlagId = row.contactsId
      signatoryFlagFlag = row.name;
    }
  })

  if (signatoryFlagFlag && signatoryFlagFlag !== '' && record.signatoryFlag === 'Default') {
    let content = '该客户项下已经存在' + signatoryFlagFlag + '，是否需要将' + record.name + '更新为默认签约人'
    _this.$Modal.confirm({
      title: '确认',
      content: content,
      okText: '确定',
      cancelText: '取消',
      onOk: () => {
        insThis.voList.getData().forEach( row => {
          if (signatoryFlagId === row.contactsId) {
            row.signatoryFlag = 'Other'
          }
        })
        insThis.voList.saveData().then((res)=>{
          _this.$Message.success('保存成功');
        }).catch(err=>{
          console.log('err',JSON.stringify(err));
          _this.$Message.success('保存失败');
        })
      }
    });
  } else {
    insThis.voList.saveData().then((res)=>{
      _this.$Message.success('保存成功');
    }).catch(err=>{
      console.log('err',JSON.stringify(err));
      _this.$Message.success('保存失败');
    })
  }
}

const tableRefresh = () => {
  insThis.voList.refresh();
}
const todetail = () =>{
  const selectedRows = insThis.voList.getSelectedRows()
  if (selectedRows.length!=1) {
    _this.$Message.error('请选择一条信息');
    return;
  }
  _this.$openModal(<ContactsInfo param = {{id :selectedRows[0].contactsId,relationId:null,readOnly:true,customerType:props.param.customerType}} contextPath={props.contextPath}/>, {
      title: '详情',
      ...props,
      onOk: (modal, component) => {
      },
    })
}

const add = () =>{
  _this.$openModal(<ContactsInfo param = {{id:null,custId:props.param.custId, isAdd:'Y',readOnly:props.param.readOnly,customerType:props.param.customerType,ownId:props.param.ownId}} contextPath={props.contextPath}/>, {
    title: '新增联系人',
    width:'50%',
    defaultButton: true,
    onOk: (modal, component) => {
      let isMainContactsFlag = '';
      let signatoryFlagFlag = '';
      const create = [];
      insThis.voList.getData().forEach( row => {
        if (row.contactsStatus === 'Normal') {
          if (row.isMainContacts === 'Y') isMainContactsFlag = row.name;
          if (row.signatoryFlag === 'Default') signatoryFlagFlag = row.name;
          const a = row.createBy+row.relationshipContacts+row.idNo;
          create.push(a)
        }
      })

      const b = _this.$cache.getUser().id+component.getData().getValue('relationshipContacts')+component.getData().getValue('idNo');
      if (create.indexOf(b) !== -1) {
        _this.$Message.error('请勿重复录入');
        return;
      }

      let content1 = ''
      let content2 = ''
      let content3 = ''
      if (isMainContactsFlag && isMainContactsFlag !== '' && component.getData().getValue('isMainContacts') === 'Y') {
        content1 +=  isMainContactsFlag
        content2 += '主联系人'
        content3 = component.getData().getValue('name')
      }

      if (signatoryFlagFlag && signatoryFlagFlag !== '' && component.getData().getValue('signatoryFlag') === 'Default') {
        if (content1 === '') {
          content1 +=  signatoryFlagFlag
          content2 += '默认签约人?'
          content3 = component.getData().getValue('name')
        } else {
          content1 +=  ('、'+signatoryFlagFlag)
          content2 +=  ('、默认签约人?')
        }
      }

      let isNoHaved = false
      const idNo = component.getData().getValue('idNo');
      if (idNo && idNo !== ''){
        _this.$rest.get(`/custInfo/checkHavedIndCustomer/${idNo}`, undefined,undefined,props.contextPath ).then(res => {
          if (res) isNoHaved = true
          if (content1 === '') {
            if (isNoHaved && props.param.customerType !== 'third') {
              _this.$Modal.confirm({
                title: '确认',
                content: '是否需要为该自然人客户建档？',
                okText: '确定',
                cancelText: '取消',
                onOk: () => {
                  component.getData().setValue('toAddInd','Y')
                  component.addSave((errors, values) => {
                    if (!errors) {
                      modal.close()
                      tableRefresh()
                    }
                  })
                },
                onCancel: () => {
                  component.getData().setValue('toAddInd','N')
                  component.addSave((errors, values) => {
                    if (!errors) {
                      modal.close()
                      tableRefresh()
                    }
                  })
                }
              })
            } else {
              component.addSave((errors, values) => {
                if (!errors) {
                  modal.close()
                  tableRefresh()
                }
              })
            }
          } else {
            let content = '该客户项下已经存在' + content1 + '，是否需要将' + content3 + '更新为'+content2
            _this.$Modal.confirm({
              title: '确认',
              content: content,
              okText: '确定',
              cancelText: '取消',
              onOk: () => {
                if (isNoHaved && props.param.customerType !== 'third') {
                  _this.$Modal.confirm({
                    title: '确认',
                    content: '是否需要为该自然人客户建档？',
                    okText: '确定',
                    cancelText: '取消',
                    onOk: () => {
                      component.getData().setValue('toAddInd','Y')
                      component.addSave((errors, values) => {
                        if (!errors) {
                          modal.close()
                          tableRefresh()
                        }
                      })
                    },
                    onCancel: () => {
                      component.getData().setValue('toAddInd','N')
                      component.addSave((errors, values) => {
                        if (!errors) {
                          modal.close()
                          tableRefresh()
                        }
                      })
                    }
                  })
                } else {
                  component.addSave((errors, values) => {
                    if (!errors) {
                      modal.close()
                      tableRefresh()
                    }
                  })
                }
              },
              onCancel: () => {
                modal.close()
              }
            });
          }
        })
      } else {
        if (content1 === '') {
          if (isNoHaved && props.param.customerType !== 'third') {
            _this.$Modal.confirm({
              title: '确认',
              content: '是否需要为该自然人客户建档？',
              okText: '确定',
              cancelText: '取消',
              onOk: () => {
                component.getData().setValue('toAddInd','Y')
                component.addSave((errors, values) => {
                  if (!errors) {
                    modal.close()
                    tableRefresh()
                  }
                })
              },
              onCancel: () => {
                component.getData().setValue('toAddInd','N')
                component.addSave((errors, values) => {
                  if (!errors) {
                    modal.close()
                    tableRefresh()
                  }
                })
              }
            })
          } else {
            component.addSave((errors, values) => {
              if (!errors) {
                modal.close()
                tableRefresh()
              }
            })
          }
        } else {
          let content = '该客户项下已经存在' + content1 + '，是否需要将' + content3 + '更新为'+content2
          _this.$Modal.confirm({
            title: '确认',
            content: content,
            okText: '确定',
            cancelText: '取消',
            onOk: () => {
              if (isNoHaved && props.param.customerType !== 'third') {
                _this.$Modal.confirm({
                  title: '确认',
                  content: '是否需要为该自然人客户建档？',
                  okText: '确定',
                  cancelText: '取消',
                  onOk: () => {
                    component.getData().setValue('toAddInd','Y')
                    component.addSave((errors, values) => {
                      if (!errors) {
                        modal.close()
                        tableRefresh()
                      }
                    })
                  },
                  onCancel: () => {
                    component.getData().setValue('toAddInd','N')
                    component.addSave((errors, values) => {
                      if (!errors) {
                        modal.close()
                        tableRefresh()
                      }
                    })
                  }
                })
              } else {
                component.addSave((errors, values) => {
                  if (!errors) {
                    modal.close()
                    tableRefresh()
                  }
                })
              }
            },
            onCancel: () => {
              modal.close()
            }
          });
        }
      }
    },
  })
}

const updateRow = () => {
  const row = insThis.voList.getSelectedRow()
  if (!row) {
    _this.$Message.error('请选择一条信息');
    return;
  }
  if (row.contactsStatus === 'Abandoned' || row.ownid !== _this.$cache.getUser().id || row.createBy !== _this.$cache.getUser().id) {
    _this.$Message.error('只能修改创建人/归属人为自己的联系人信息');
    return;
  }

   _this.$openModal(<ContactsInfo param = {{id:row.contactsId,custId:null,readOnly:props.param.readOnly,customerType:props.param.customerType}} contextPath={props.contextPath}/>, {
      title: '修改联系人',
      defaultButton: true,
      ...props,
      onOk: (modal, component) => {
        let isMainContacts = '';
        let isRepayContacts = '';
        let isRecipient = '';
        insThis.voList.getData().forEach(item => {
          if (item.contactsStatus === 'Normal') {
            if (item.isMainContacts === 'Y') isMainContacts = item.isMainContacts
            if (item.isRepayContacts === 'Y') isRepayContacts = item.isRepayContacts
            if (item.isRecipient === 'Y') isRecipient = item.isRecipient
          }
        })

        let isMainContacts_a = '';
        let isRepayContacts_a = '';
        let isRecipient_a = '';
        insThis.voList.getData().forEach(item => {
          if (item.contactsStatus === 'Normal' && item.contactsId !== component.getData().getValue('contactsId') && item.isMainContacts === 'Y') {
            isMainContacts_a = item.isMainContacts
          }
          if (item.contactsStatus === 'Normal' && item.contactsId !== component.getData().getValue('contactsId') && item.isRepayContacts === 'Y') {
            isRepayContacts_a = item.isRepayContacts
          }
          if (item.contactsStatus === 'Normal' && item.contactsId !== component.getData().getValue('contactsId') && item.isRecipient === 'Y') {
            isRecipient_a = item.isRecipient
          }
        })

        if (isMainContacts_a === '' && component.getData().getValue('isMainContacts') === 'Y') {
          isMainContacts_a = 'Y'
        }
        if (isRepayContacts_a === '' && component.getData().getValue('isRepayContacts') === 'Y') {
          isRepayContacts_a = 'Y'
        }
        if (isRecipient_a === '' && component.getData().getValue('isRecipient') === 'Y') {
          isRecipient_a = 'Y'
        }

        let arr = [];
        if (isMainContacts !== '' && isMainContacts_a === '') arr.push('主联系人')
        if (isRepayContacts !== '' && isRepayContacts_a === '') arr.push('还款联系人')
        if (isRecipient !== '' && isRecipient_a === '') arr.push('收件人')

        if (arr.length > 0) {
          let content = '该客户项下必须有' + arr.join(',') + '，如需更换请直接勾选新的' + arr.join(',')
          _this.$Message.error(content);
          return;
        }

        let isMainContactsFlag = '';
        let signatoryFlagFlag = '';
        const create = [];
        insThis.voList.getData().forEach( row => {
          if (component.getData().getValue('contactsId') !== row.contactsId && item.contactsStatus === 'Normal') {
            if (row.isMainContacts === 'Y' ) isMainContactsFlag = row.name;
            if (row.signatoryFlag === 'Default') signatoryFlagFlag = row.name;
            const a = row.createBy+row.relationshipContacts+row.idNo;
            create.push(a)
          }
        })

        const b = component.getData().getValue('createBy')+component.getData().getValue('relationshipContacts')+component.getData().getValue('idNo');
        if (create.indexOf(b) !== -1) {
          _this.$Message.error('请勿重复录入');
          return;
        }

        let content1 = ''
        let content2 = ''
        let content3 = ''
        if (isMainContactsFlag && isMainContactsFlag !== '' && component.getData().getValue('isMainContacts') === 'Y') {
          content1 +=  isMainContactsFlag
          content2 += '主联系人'
          content3 = component.getData().getValue('name')
        }

        if (signatoryFlagFlag && signatoryFlagFlag !== '' && component.getData().getValue('signatoryFlag') === 'Default') {
          if (content1 === '') {
            content1 +=  signatoryFlagFlag
            content2 += '默认签约人?'
            content3 = component.getData().getValue('name')
          } else {
            content1 +=  ('、'+signatoryFlagFlag)
            content2 +=  ('、默认签约人?')
          }
        }

        let isNoHaved = false
        const idNo = component.getData().getValue('idNo');
        if (idNo && idNo !== ''){
          _this.$rest.get(`/custInfo/checkHavedIndCustomer/${idNo}`,  undefined,undefined,props.contextPath).then(res => {
            if (res) isNoHaved = true
            if (content1 === '') {
              if (isNoHaved && props.param.customerType !== 'third') {
                _this.$Modal.confirm({
                  title: '确认',
                  content: '是否需要为该自然人客户建档？',
                  okText: '确定',
                  cancelText: '取消',
                  onOk: () => {
                    component.getData().setValue('toAddInd','Y')
                    component.addSave((errors, values) => {
                      if (!errors) {
                        modal.close()
                        tableRefresh()
                      }
                    })
                  },
                  onCancel: () => {
                    component.getData().setValue('toAddInd','N')
                    component.addSave((errors, values) => {
                      if (!errors) {
                        modal.close()
                        tableRefresh()
                      }
                    })
                  }
                })
              } else {
                component.addSave((errors, values) => {
                  if (!errors) {
                    modal.close()
                    tableRefresh()
                  }
                })
              }
            } else {
              let content = '该客户项下已经存在' + content1 + '，是否需要将' + content3 + '更新为'+content2
              _this.$Modal.confirm({
                title: '确认',
                content: content,
                okText: '确定',
                cancelText: '取消',
                onOk: () => {
                  if (isNoHaved && props.param.customerType !== 'third') {
                    _this.$Modal.confirm({
                      title: '确认',
                      content: '是否需要为该自然人客户建档？',
                      okText: '确定',
                      cancelText: '取消',
                      onOk: () => {
                        component.getData().setValue('toAddInd','Y')
                        component.addSave((errors, values) => {
                          if (!errors) {
                            modal.close()
                            tableRefresh()
                          }
                        })
                      },
                      onCancel: () => {
                        component.getData().setValue('toAddInd','N')
                        component.addSave((errors, values) => {
                          if (!errors) {
                            modal.close()
                            tableRefresh()
                          }
                        })
                      }
                    })
                  } else {
                    component.addSave((errors, values) => {
                      if (!errors) {
                        modal.close()
                        tableRefresh()
                      }
                    })
                  }
                },
                onCancel: () => {
                  modal.close()
                }
              });
            }
          })
        } else {
          if (content1 === '') {
            if (isNoHaved && props.param.customerType !== 'third') {
              _this.$Modal.confirm({
                title: '确认',
                content: '是否需要为该自然人客户建档？',
                okText: '确定',
                cancelText: '取消',
                onOk: () => {
                  component.getData().setValue('toAddInd','Y')
                  component.addSave((errors, values) => {
                    if (!errors) {
                      modal.close()
                      tableRefresh()
                    }
                  })
                },
                onCancel: () => {
                  component.getData().setValue('toAddInd','N')
                  component.addSave((errors, values) => {
                    if (!errors) {
                      modal.close()
                      tableRefresh()
                    }
                  })
                }
              })
            } else {
              component.addSave((errors, values) => {
                if (!errors) {
                  modal.close()
                  tableRefresh()
                }
              })
            }
          } else {
            let content = '该客户项下已经存在' + content1 + '，是否需要将' + content3 + '更新为'+content2
            _this.$Modal.confirm({
              title: '确认',
              content: content,
              okText: '确定',
              cancelText: '取消',
              onOk: () => {
                if (isNoHaved && props.param.customerType !== 'third') {
                  _this.$Modal.confirm({
                    title: '确认',
                    content: '是否需要为该自然人客户建档？',
                    okText: '确定',
                    cancelText: '取消',
                    onOk: () => {
                      component.getData().setValue('toAddInd','Y')
                      component.addSave((errors, values) => {
                        if (!errors) {
                          modal.close()
                          tableRefresh()
                        }
                      })
                    },
                    onCancel: () => {
                      component.getData().setValue('toAddInd','N')
                      component.addSave((errors, values) => {
                        if (!errors) {
                          modal.close()
                          tableRefresh()
                        }
                      })
                    }
                  })
                } else {
                  component.addSave((errors, values) => {
                    if (!errors) {
                      modal.close()
                      tableRefresh()
                    }
                  })
                }
              },
              onCancel: () => {
                modal.close()
              }
            });
          }
        }
      },
   })
}

const handleDelete = () => {
  const rows = insThis.voList.getSelectedRows()
  if (rows[0].contactsStatus === 'Abandoned') {
    _this.$Message.error('废弃状态的联系人信息，不可修改或删除');
    return;
  }

  let isMainContacts = '';
  let isRepayContacts = '';
  let isRecipient = '';
  insThis.voList.getData().forEach(item => {
    if (item.contactsStatus === 'Normal') {
      if (item.isMainContacts === 'Y') isMainContacts = item.isMainContacts
      if (item.isRepayContacts === 'Y') isRepayContacts = item.isRepayContacts
      if (item.isRecipient === 'Y') isRecipient = item.isRecipient
    }
  })

  let isMainContacts_a = '';
  let isRepayContacts_a = '';
  let isRecipient_a = '';
  insThis.voList.getData().forEach(item => {
    if (item.contactsStatus === 'Normal' && item.contactsId !== rows[0].contactsId && item.isMainContacts === 'Y') {
      isMainContacts_a = item.isMainContacts
    }
    if (item.contactsStatus === 'Normal' && item.contactsId !== rows[0].contactsId && item.isRepayContacts === 'Y') {
      isRepayContacts_a = item.isRepayContacts
    }
    if (item.contactsStatus === 'Normal' && item.contactsId !== rows[0].contactsId && item.isRecipient === 'Y') {
      isRecipient_a = item.isRecipient
    }
  })

  let arr = [];
  if (isMainContacts !== '' && isMainContacts_a === '') arr.push('主联系人')
  if (isRepayContacts !== '' && isRepayContacts_a === '') arr.push('还款联系人')
  if (isRecipient !== '' && isRecipient_a === '') arr.push('收件人')

  if (arr.length > 0) {
    let content = '该客户项下必须有' + arr.join(',') + '，如需更换请直接勾选新的' + arr.join(',')
    _this.$Message.error(content);
    return;
  }

  _this.$Modal.confirm({
    title: '删除确认',
    content: `您确定删除吗？删除后数据不可恢复！`,
    okText: '确定',
    cancelText: '取消',
    onOk: () => {
      rows[0].contactsStatus = 'Abandoned';
      insThis.voList.saveData(rows);
    }
  });
}

const getSelectedRow = () =>{
  return insThis.voList.getSelectedRow()
}

const _renderContactsInfo = () => {
  return (
      <DataTable
         dataFormId="cust-ContactsList"
         formReady={formReady}
         dataReady={dataReady}
         params ={{custId:props.param.custId}}
         contextPath={props.contextPath}
         showPagination={false}
         pageSize={200}
         onChange={tableOnChange}
         />
  )
}
defineExpose({
  getSelectedRow
})
</script>
<style lang='less'>
</style>

