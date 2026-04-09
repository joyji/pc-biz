<template>
  <component :is='render'></component>
</template>

<script setup lang='jsx'>
import { Select } from '@amix/components';
import VirtualRelateContract from './VirtualRelateContract';

const props = defineProps([]);

const _this = getCurrentInstance().proxy;

const state = reactive({
  virtualAccountNumber: '',
  virtualContractNo: '',
  contractNo: '',
});

const formReady = async (voinfo) => {
  _this.voinfo = voinfo;
  // 开户人
  _this.voinfo.setItemTemplate('custName', () => {
    return (
      <Select
        options={ state.custNameOptions } 
        optionField="id" 
        optionName="custName" 
        placeholder="请输入"
        allowClear={false}
        showArrow={false} 
        filterOption={false} 
        onSearch={onSearch}
        onSelect={onSelect}
        onChange={onChange}
      />
    )
  }, false);
  // 开户人角色 custRole
  _this.voinfo.setValueReadonly('custRole', true);
  _this.voinfo.setItemRequired('custRole', false);
  // 选取关联合同
  _this.voinfo.setItemSuffix('contractNo', () => {
    return (<Icon type="Icon-Form-SelectPopup-Nomal" onClick={relateContractClick} />)
  });
}

const relateContractClick = () => {
  const ownInfoV = _this.voinfo.getValue('ownInfo');
  if (ownInfoV) {
    _this.$openModal(<VirtualRelateContract/>, {
      defaultButton: true,
      title: '关联合同',
      width: '66.4%',
      onOk: (modal, component, btn) => {
        component.save((rows) => {
          _this.$rest.post('/virtualAccount/checkOwnInfoAfterSelectedContract', {
            ownInfoCode: ownInfoV,
            checkContractInfoList: rows
          }, null, 'after') .then(res => {
              if (res.code === '00000000') {
                const contractIdList = [];
                state.virtualAccountNumber = '';
                state.virtualContractNo = '';
                state.contractNo = '';
                rows.forEach(item => {
                  const d = {};
                  d.contractId = item.contractId;
                  d.contractStage = item.contractStage;
                  d.contractNo = item.contractNo;
                  contractIdList.push(d);
                  if (item.contractNo) state.contractNo = !state.contractNo ? item.contractNo : [state.contractNo, item.contractNo].join(',');
                  if (item.virtualAccountNumber) {
                    state.virtualAccountNumber = !state.virtualAccountNumber ? 
                      item.virtualAccountNumber : 
                      [state.virtualAccountNumber, item.virtualAccountNumber].join(',');
                    state.virtualContractNo = !state.virtualContractNo ? item.contractNo : [state.virtualContractNo, item.contractNo].join(',');
                  }
                });
                _this.voinfo.setData({
                  contractNo: state.contractNo,
                  contractId: JSON.stringify(contractIdList),
                });
                modal.close();
              } else {
                _this.$Message.error(res.message);
              }
          }).catch(err1 => {
            _this.$Message.error(err1.message);
          });
        });
      },
      onCancel: (a, b) => {
      }
    });
  } else {
    _this.$Message.error('请先选择公司主体！');
  }
}

// 开户人 输入
const onSearch = (v) => {
  if (v) {
    _this.$rest.get('/virtualAccount/getCustList', {
      custName: v
    }, null, 'after') .then(res => {
        if (res) {
          const { data } = res
          state.custNameOptions = data
        }
    }).catch(err1 => {
    });
  }
}

// 开户人 选中
const onSelect = () => {
  // 开户人保存字段
  const d = _this.voinfo.getData();
  const selectD = {};
  if (state.custNameOptions) {
    state.custNameOptions.forEach(item => {
      if (item.id === d.custName) {
        selectD.custName = item.custName;
        selectD.custId = item.id;
        selectD.custNo = item.custNo;
        selectD.custRole = item.custRole;
        item.custRoleList && _this.voinfo.setItemDict('custRole', () => {
          item.custRoleList.forEach(item => {
            item.name = item.custRoleName;
            item.code = item.custRole;
          });
          return item.custRoleList
        });
        _this.voinfo.setValueReadonly('custRole', false);
        _this.voinfo.setItemRequired('custRole', true);
      }
    });
  }
  _this.voinfo.setData({...d, ...selectD});
}

const onChange = (v) => {
 if (!v) {
  _this.voinfo.setValueReadonly('custRole', true);
  _this.voinfo.setItemRequired('custRole', false);
  nextTick(() => {
    _this.voinfo.setValue('custRole', null);
    _this.voinfo.validateItem('custRole');
  });
 }
}

const save = () => {
  return new Promise((resolve, reject) => {
    _this.voinfo.validate(error => {
      if (!error) {
        contractNotEndCheck(_this.voinfo.getValue('custId'),_this.voinfo.getValue('custRole'),_this.voinfo.getValue('ownInfo'), resolve, reject);
      }
    });
  });
}
const contractNotEndCheck = (custId,custRole,ownInfo, resolve, reject) => {
  _this.$rest.get('/virtualAccount/contractNotEndCheck', {
    custId,
    custRole,
    ownInfo
  }, null, 'after') .then(res => {
    if (res) {
      if(res.data.isExists) {
        _this.$Modal.confirm({
          title: '确认',
          content: '该承租人存在未结清的存量合同（' + res.data.contractNumbers + '），请及时将合同的还款账号修改为虚拟账户。',
          onOk: () => {
            actualSave(resolve, reject);
          },
          onCancel: () => {
          }
        })
      } else {
        // 选取关联合同
        const contractNoV = _this.voinfo.getValue('contractNo');
        if (contractNoV) {
          const txt = state.virtualAccountNumber ? 
            '合同:' + state.virtualContractNo + '已绑定虚拟账户，确认后，将断开与原虚拟账号的关联关系？' : 
            '您即将修改所选合同的虚拟还款账户，请确认进行本次操作!';
          _this.$Modal.confirm({
            title: '确认',
            content: txt,
            onOk: () => {
              actualSave(resolve, reject);
            },
            onCancel: () => {
            }
          });
        } else {
          actualSave(resolve, reject);
        }
      }
    }
  }).catch(err1 => {
  });
}
const saveAjax = (resolve, reject) => {
  contractNotEndCheck(_this.voinfo.getValue('custId'),_this.voinfo.getValue('custRole'),_this.voinfo.getValue('ownInfo'), resolve, reject);
}

const actualSave = (resolve, reject) => {
  _this.voinfo.saveData().then(res => {
    _this.$Message.success('取号成功！');
    resolve && resolve(res);
  }).catch(e => {
    if (!e.errorFields) {
      _this.$Modal.error({
        title: '取号失败',
        content: e.message
      });
      reject && reject(e);
    }
  });
}

const render = () => {
  return <div>
    <DetailInfo dataFormId="virtualaccount-VirtualAccountSummary"
      saveMessageEnable={false}
      formReady={formReady}
      contextPath="after"
      disabledContainer={true}
    />
  </div>;
}

defineExpose({
  save
})
</script>
