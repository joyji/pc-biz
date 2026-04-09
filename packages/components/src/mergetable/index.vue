<template>
  <component :is="_render"/>
</template>
<script setup lang="jsx">
import * as components from '../index';
import {Button, Icon} from '../index';
import {Dropdown, Menu, Table} from 'ant-design-vue';
import InfoModal from './infoModal.vue'

const COMPONENT_NAME = 'RoMergeTable'
defineOptions({
  name: COMPONENT_NAME,
})
const {_prefix} = inject('GLOBAL_CONFIG', {})
const _this = getCurrentInstance().proxy
const props = defineProps({
  reading: {
    type: Boolean,
    default: false
  },
  columns: {
    type: Array,
    default: () => []
  },
  dataSource: {
    type: Array,
    default: () => []
  },
  modelId: String
})
const state = reactive({
  reading: props.reading,
  columns: props.columns,
  dataSource: props.dataSource,
  mergerRowNum: 1,
  mergerColNum: 1,
  passValArray: [],
  modelId: props.modelId
})
const currentColSort = ref([])
onMounted(() => {
  let columns = state.columns
  currentColSort.value = columnsSort(columns, []);
  state.columns = columnsHandler(columns)
})

function isJSON(str) {
  if (typeof str == 'string') {
    try {
      const obj = JSON.parse(str);
      return !!(typeof obj == 'object' && obj);

    } catch (e) {
      return false;
    }
  }
}

const columnsSort = (columns, newColumns) => {
  for (let i = 0; i < columns.length; i++) {
    if (columns[i].children) {
      columnsSort(columns[i].children, newColumns);
    } else {
      newColumns.push(columns[i]);
    }
  }
  return newColumns;
};
const columnsHandler = (columns) => {
  return columns.map(column => {
    return {
      ...column,
      title: column.name || column.title,
      dataIndex: column.code || column.dataIndex,
      key: column.code || column.key,
      render: (text, record, index) => _renderColumns(text || column.defaultValue || text,
          column?.elementUIHint?.editStyle || 'Text', record, index, column, column.code || column.key),
      children: column?.children?.length > 0 ? columnsHandler(column.children) : undefined,
      reading: state.reading,
      onCell: (record) => {
        return {
          record: record,
          code: column.key,
          rowSpan: record?.elementUIHint?.[column.key]?.rowSpan,
          colSpan: record?.elementUIHint?.[column.key]?.colSpan,
        };
      }
    };
  });
};
const _renderColumns = (text, comp, record, index, column, key) => {
  if (!record[key]) {
    record[key] = undefined;
  }
  let newText;
  let Comp;
  if (isJSON(record?.[key]) && state.reading) {
    Comp = components[JSON.parse(record[key]).style || comp];
    newText = JSON.parse(record[key]).value;
    state.passValArray.map(passVal => {
      if (passVal.key === JSON.parse(record[key]).key) {
        newText = passVal.value || JSON.parse(record[key]).value;
      }
    });
  } else {
    Comp = components[record?.elementUIHint?.[key]?.cellStyle || comp];
  }
  return (
      <div className={isJSON(record?.[key]) ? '' : `${_prefix}-mergetable-cell`}>
        {
          state.reading ?
              isJSON(record?.[key]) ?
                  newText && h(<Comp/>, {
                    reading: true,
                    value: newText,
                    item: {...record?.elementUIHint?.[key], dataType: JSON.parse(record[key]).label},
                    decimalDigits: record?.elementUIHint?.[key]?.decimalDigits
                  })
                  :
                  record?.elementUIHint?.[key]?.isEdit ?
                      <div>
                        {text}
                        <Icon
                            type="Icon-Btn-Edit"
                            style={{height: 20, lineHeight: '23px', cursor: 'pointer'}}
                            onClick={e => onChangeInfo(e, record, record?.elementUIHint?.[key]?.rowSpan, key)}
                        />
                      </div> : text && h(<Comp/>, {
                    reading: true,
                    value: text,
                    item: {...record?.elementUIHint?.[key], dataType: ''},
                    decimalDigits: record?.elementUIHint?.[key]?.decimalDigits
                  })
              :
              <div style={{display: 'flex', alignItems: 'center'}}>
                {h(<Comp onChange={e => changeTbodyCell(e, record, key)}/>, {
                  value: record?.[key],
                  style: {width: '80%'},
                  item: {...record?.elementUIHint?.[key], dataType: ''},
                  decimalDigits: record?.elementUIHint?.[key]?.decimalDigits
                })}
                <Dropdown overlay={_renderMenu(record, 'tbody', key)} onOpenChange={onVisibleChange}>
                  <Icon
                      type="Icon-Form-SelectPopup-Nomal"
                      style={{height: 20, lineHeight: '23px', cursor: 'pointer'}}
                  />
                </Dropdown>
              </div>
        }

      </div>
  );
};
const _renderTableRow = (row) => {
  const children = row.children;
  const record = children[0] && children[0].props.record;
  if (!record) {
    return <tr>{children}</tr>;
  }
  return (
      <tr
          {...row}
          key={record.key}
      >
        {children.map((cell, i) => {
          return cell;
        })}
      </tr>
  );
};
const onChangeRowNum = (e) => {
  state.mergerRowNum = e
  nextTick(() => {
    let columns = state.columns
    state.columns = columnsHandler(columns)
  })
};
const onChangeColNum = (e) => {
  state.mergerColNum = e
  nextTick(() => {
    let columns = state.columns
    state.columns = columnsHandler(columns)
  })
};
const onVisibleChange = (visible) => {
  if (!visible) {
    state.mergerColNum = 1;
    state.mergerRowNum = 1
    nextTick(() => {
      let columns = state.columns
      state.columns = columnsHandler(columns)
    })
  }
};
const _renderMenu = (record, table, code) => {
  if (table === 'tbody') {
    return (
        <Menu onClick={e => handleMenuClick(e, record, table, code)}>
          <Menu.Item key={'right'}>
            向右合并
            <span onClick={e => e.stopPropagation()}>
                            <InputNumber
                                min={1}
                                value={state.mergerColNum} onChange={onChangeColNum}
                            />
                        </span>行
          </Menu.Item>
          <Menu.Item key={'down'}>
            向下合并
            <span onClick={e => e.stopPropagation()}>
                            <InputNumber
                                min={1}
                                value={state.mergerRowNum}
                                onChange={onChangeRowNum}
                            />
                        </span>行
          </Menu.Item>
          <Menu.Item key={'addRowDown'}>
            向下新增行
          </Menu.Item>
          <Menu.Item key={'deleteRow'}>
            删除该行
          </Menu.Item>
          <Menu.Item key={'changeCellStyle'}>
            修改单元格样式
          </Menu.Item>
          <Menu.Item key={'cellMergeOff'}
                     style={{display: (record?.elementUIHint?.[code]?.colSpan > 1 || record?.elementUIHint?.[code]?.rowSpan > 1) ? '' : 'none'}}>
            取消单元格合并
          </Menu.Item>
        </Menu>
    );
  } else if (table === 'thead') {
    const parent = getParentColumn(state.columns, record?.key);
    const index = parent.findIndex(item => item.key === record?.key);
    const isParentCol = state.columns.findIndex(column => column.key === record?.key);
    return (
        <Menu onClick={e => handleMenuClick(e, record, table, code)}>
          <Menu.Item key={'right'}
                     disabled={((record?.colSpan || 1) + index >= parent.length) || record?.children || parent[index + 1]?.children}>
            向右合并
          </Menu.Item>
          <Menu.Item key={'addChild'} disabled={record?.colSpan > 1}>
            新增子表头
          </Menu.Item>
          <Menu.Item key={'deleteChild'}>
            删除该表头
          </Menu.Item>
          <Menu.Item key={'addColumn'} disabled={isParentCol === -1}>
            向右新增列
          </Menu.Item>
          <Menu.Item key={'changColumnProp'}>
            修改列属性
          </Menu.Item>
          <Menu.Item key={'changeCellStyle'}>
            修改单元格样式
          </Menu.Item>
          <Menu.Item key={'theadMergeOff'} style={{display: record?.colSpan > 1 ? '' : 'none'}}>
            取消表头合并
          </Menu.Item>
        </Menu>
    );
  }

}
const onChangeInfo = (e, record, rowSpan, key) => {
  console.log(record);
  let passValArray = state.passValArray
  const editCellArray = [];
  const index = state.dataSource.findIndex(data => data.key === record.key);
  if (record?.elementUIHint?.[key]?.editField && record?.elementUIHint?.[key]?.editField?.length > 0) {
    editCellArray.push(...JSON.parse(record.elementUIHint[key].editField));
  } else {
    for (let i = 0; i < (rowSpan || 1); i++) {
      const propArray = Object.keys(state.dataSource[index + i]);
      propArray.forEach(prop => {
        if (isJSON(state.dataSource[index + i][prop])) {
          editCellArray.push(JSON.parse(state.dataSource[index + i][prop]));
        }
      });
    }
  }
  _this.$openModal(<InfoModal editCellArray={editCellArray} passValArray={passValArray} type={'editCell'}/>, {
    defaultButton: true,
    width: '40%',
    title: '编辑单元格',
    onOk: (modal, compnent, btn) => {
      compnent.formRef.current.validateFields().then((values) => {
            btn.setLoading(false);
            modal.close();
            editCellArray.forEach(editCell => {
              if (!passValArray[passValArray.findIndex(passVal => passVal?.key === editCell.key)]) {
                editCell.value = values[editCell.key];
                passValArray.push(editCell);
              } else {
                passValArray[passValArray.findIndex(passVal => passVal.key === editCell.key)].value = values[editCell.key];
              }
            });
            state.passValArray = passValArray;
            nextTick(() => {
              let columns = state.columns
              state.columns = columnsHandler(columns)
            })
          }
      );
    }
  });
};
const _renderTableCell = (cell) => {
  return (
      <td class={'ant-table-cell'}
          style={{
            ...cell.style, padding: 3, margin: 1, borderRight: 'solid 1px #EDEDED', borderBottom: 'solid 1px #EDEDED',
            ...cell.record?.elementUIHint?.[cell.code]?.htmlStyle
          }}
          colSpan={cell.colSpan}
          rowSpan={cell.rowSpan}
      >
        {cell.children}
      </td>
  );
};
const _renderTableHeaderRow = (row) => {
  const children = row.children;
  return (
      <tr class={row.className} style={row.style}>
        {
          children.map((child, index) => {
            const column = findCurrentColum(state.columns, child.key);
            return column?.reading ?
                <th
                    key={child.key}
                    style={{
                      padding: 3, margin: 1, borderRight: 'solid 1px #EDEDED', borderBottom: 'solid 1px #EDEDED',
                      ...column?.elementUIHint?.htmlStyle,
                      display: column?.colSpan === 0 ? 'none' : ''
                    }}
                    rowSpan={column?.rowSpan || child.props?.rowSpan}
                    colSpan={column?.colSpan || child.props?.colSpan}
                >
                  {child.props.children}
                </th>
                :
                <th
                    key={child.key}
                    style={{
                      padding: 3, margin: 1, borderRight: 'solid 1px #EDEDED', borderBottom: 'solid 1px #EDEDED',
                      ...column?.elementUIHint?.htmlStyle,
                      display: column?.colSpan === 0 ? 'none' : ''
                    }}
                    rowSpan={column?.rowSpan || child.props?.rowSpan}
                    colSpan={column?.colSpan || child.props?.colSpan}
                >
                  <Text value={column?.title} style={{width: '80%'}} onChange={e => changeTheadCell(e, column)}/>
                  <Dropdown overlay={_renderMenu(column, 'thead')}>
                    <Icon
                        type="Icon-Form-SelectPopup-Nomal"
                        style={{height: 20, lineHeight: '23px', cursor: 'pointer'}}
                    />
                  </Dropdown>
                </th>;
          })
        }
      </tr>
  );
};
const changeTbodyCell = (val, record, code) => {
  const index = state.dataSource.findIndex(data => data.key === record.key);
  const newDataSource = [...state.dataSource];
  const newRecord = {...state.dataSource[index]};
  newRecord[code] = val;
  newDataSource[index] = newRecord;
  state.dataSource = newDataSource
};
const changeTheadCell = (val, record) => {
  const newRecord = findCurrentColum(state.columns, record.key);
  newRecord.title = val;
  const newColumns = replaceCell(state.columns, newRecord);
  state.columns = columnsHandler(newColumns)
};
const findCurrentColum = (columns, key) => {
  const column = columns.find(fit => fit.key === key);
  if (!column) {
    for (let i = 0; i < columns.length; i++) {
      if (columns[i].children) {
        let colum = findCurrentColum(columns[i].children, key)
        if (colum) {
          return colum
        }
      }
    }
  }
  return column;
};
const getParentColumn = (columns, key) => {
  const column = columns.find(fit => fit.key === key);
  if (!column) {
    for (let i = 0; i < columns.length; i++) {
      if (columns[i].children) {
        if (findCurrentColum(columns[i].children, key)) {
          return getParentColumn(columns[i].children, key);
        }
      }
    }
  }
  return columns;
};
const replaceCell = (columns, record, status, key) => {
  const index = columns.findIndex(fit => fit.key === (key || record.key));
  if (index === -1) {
    for (let i = 0; i < columns.length; i++) {
      if (columns[i].children) {
        replaceCell(columns[i].children, record, status, key);
      }
    }
  } else {
    if (status === 'delete') {
      columns.splice(index, record?.colSpan || 1);
    } else {
      columns[index] = record;
    }
  }
  return columns;
};
const handleMenuClick = (e, record, table, code) => {
  let newRecord;
  let index;
  let recordIndex;
  let changeKey;
  let newDataSource;
  let newColumns;
  currentColSort.value = columnsSort(state.columns, []);
  if (e.key === 'right') {
    if (table === 'thead') {
      if (state.columns.findIndex(item => item.key === record.key) > -1) {
        newRecord = {
          ...record,
          colSpan: record?.colSpan ? (record.colSpan += 1) : 2
        };
        index = state.columns.findIndex(item => item.key === newRecord.key);
        if (index + newRecord.colSpan > state.columns.length) {
          newRecord.colSpan = state.columns.length - index;
        }
        newColumns = [...state.columns];
        for (let i = 1; i < newRecord.colSpan; i++) {
          if (newColumns[index + i]?.colSpan > 0) {
            newRecord.colSpan = newRecord.colSpan + newColumns[index + i].colSpan - 1;
          }
          newColumns[index + i].colSpan = 0;
        }
        newColumns[index] = newRecord;
        state.columns = columnsHandler(newColumns)
      } else {
        newRecord = {
          ...record,
          colSpan: record?.colSpan ? (record.colSpan += 1) : 2
        };
        newColumns = replaceCell(state.columns, newRecord);
        index = currentColSort.value.findIndex(item => item.key === newRecord.key);
        let changedCol = currentColSort.value[index + 1];
        changedCol = {
          ...changedCol,
          colSpan: 0
        };
        newColumns = replaceCell(newColumns, changedCol);
        state.columns = columnsHandler(newColumns)
      }
    } else if (table === 'tbody') {
      newRecord = {
        ...record,
        elementUIHint: {
          ...record?.elementUIHint,
          [code]: {
            ...record?.elementUIHint[code],
            colSpan: record?.elementUIHint?.[code]?.colSpan ? (record.elementUIHint[code].colSpan += state.mergerColNum) : 1 + state.mergerColNum
          }
        }
      };
      index = currentColSort.value.findIndex(item => item.key === code);
      if (index + newRecord.elementUIHint[code].colSpan > currentColSort.value.length) {
        newRecord.elementUIHint[code].colSpan = currentColSort.value.length - index;
      }
      recordIndex = state.dataSource.findIndex(item => item.key === newRecord.key);
      newDataSource = [...state.dataSource];
      for (let n = 1; n < newRecord.elementUIHint[code].colSpan; n++) {
        changeKey = currentColSort.value[index + n].key;
        if (newRecord.elementUIHint[code]?.rowSpan > 1) {
          for (let i = 1; i < newRecord.elementUIHint[code].rowSpan; i++) {
            newDataSource[recordIndex + i] = {
              ...newDataSource?.[recordIndex + i],
              elementUIHint: {
                ...newDataSource?.[recordIndex + i].elementUIHint,
                [changeKey]: {
                  ...newDataSource?.[recordIndex + i].elementUIHint[changeKey],
                  colSpan: 0,
                  rowSpan: 0,
                }
              }
            };
          }
        }
        newRecord = {
          ...newRecord,
          elementUIHint: {
            ...newRecord?.elementUIHint,
            [code]: {
              ...newRecord?.elementUIHint[code],
              colSpan: newRecord?.elementUIHint?.[changeKey]?.colSpan > 0 ? newRecord?.elementUIHint[code].colSpan + newRecord.elementUIHint[changeKey].colSpan - state.mergerColNum : newRecord?.elementUIHint[code].colSpan,
            },
            [changeKey]: {
              ...newRecord?.elementUIHint[changeKey],
              colSpan: 0,
              rowSpan: 0,
            }
          }
        };
      }
      newDataSource[recordIndex] = newRecord;
      state.dataSource = newDataSource
    }
  } else if (e.key === 'down') {
    if (table === 'thead') {

    } else if (table === 'tbody') {
      newRecord = {
        ...record,
        elementUIHint: {
          ...record?.elementUIHint,
          [code]: {
            ...record?.elementUIHint[code],
            rowSpan: record?.elementUIHint?.[code]?.rowSpan ? (record.elementUIHint[code].rowSpan += state.mergerRowNum) : 1 + state.mergerRowNum
          }
        }
      };
      recordIndex = state.dataSource.findIndex(item => item.key === newRecord.key);
      if (recordIndex + newRecord.elementUIHint[code].rowSpan > state.dataSource.length) {
        newRecord.elementUIHint[code].rowSpan = state.dataSource.length - index;
      }
      newDataSource = [...state.dataSource];
      for (let n = 1; n < newRecord.elementUIHint[code].rowSpan; n++) {
        newRecord.elementUIHint[code].rowSpan = newRecord.elementUIHint[code].rowSpan + (newDataSource[recordIndex + n]?.elementUIHint?.[code]?.rowSpan || 1) - 1;
        if (newRecord.elementUIHint[code]?.colSpan > 1) {
          index = currentColSort.value.findIndex(item => item.key === code);
          for (let m = 1; m < newRecord.elementUIHint[code].colSpan; m++) {
            changeKey = currentColSort.value[index + m].key;
            newDataSource[recordIndex + n] = {
              ...newDataSource[recordIndex + n],
              elementUIHint: {
                ...newDataSource[recordIndex + n]?.elementUIHint,
                [code]: {
                  ...newDataSource[recordIndex + n]?.elementUIHint[code],
                  colSpan: newRecord.elementUIHint?.[code]?.colSpan,
                  rowSpan: 0,
                },
                [changeKey]: {
                  ...newDataSource[recordIndex + n]?.elementUIHint[changeKey],
                  colSpan: 0,
                  rowSpan: 0,
                }
              }
            };
          }
        } else {
          newDataSource[recordIndex + n] = {
            ...newDataSource[recordIndex + n],
            elementUIHint: {
              ...newDataSource[recordIndex + n]?.elementUIHint,
              [code]: {
                ...newDataSource[recordIndex + n]?.elementUIHint[code],
                colSpan: newRecord.elementUIHint?.[code]?.colSpan,
                rowSpan: 0,
              }
            }
          };
        }
      }
      newDataSource[recordIndex] = newRecord;
      state.dataSource = newDataSource
      nextTick(() => {
        let columns = state.columns;
        state.columns = columnsHandler(columns)
      })
    }
  } else if (e.key === 'addChild') {
    _this.$openModal(<InfoModal columns={currentColSort.value}/>, {
      defaultButton: true,
      width: '40%',
      title: '新增子表头',
      onOk: (modal, compnent, btn) => {
        compnent.formRef.current.validateFields().then(values => {
              btn.setLoading(false);
              modal.close();
              if (!record.children) {
                record.children = [];
              }
              record.children && record.children.push({...values, dataIndex: values.key});
              newColumns = replaceCell(state.columns, record);
              state.columns = columnsHandler(newColumns)
              nextTick(() => {
                currentColSort.value = columnsSort(state.columns, [])
              })
            }
        );
      }
    });
  } else if (e.key === 'deleteChild') {
    newColumns = replaceCell(state.columns, record, 'delete');
    state.columns = columnsHandler(newColumns)
  } else if (e.key === 'addRowDown') {
    index = state.dataSource.findIndex(data => data.key === record.key);
    addRow(index + 1);
  } else if (e.key === 'deleteRow') {
    index = state.dataSource.findIndex(data => data.key === record.key);
    if (record?.elementUIHint) {
      for (const key in record?.elementUIHint) {
        if (record?.elementUIHint[key].rowSpan && record?.elementUIHint[key].rowSpan > 1) {
          state.dataSource[index + 1] = {
            ...state.dataSource[index + 1],
            elementUIHint: {
              ...record.elementUIHint,
              [key]: {
                ...record.elementUIHint[key],
                rowSpan: record?.elementUIHint[key].rowSpan - 1
              }
            }
          };
        } else if (record?.elementUIHint?.[key]?.rowSpan === 0) {
          for (let h = index; h > -1; h--) {
            if (state.dataSource[h].elementUIHint[key]?.rowSpan > 1) {
              state.dataSource[h].elementUIHint[key].rowSpan = state.dataSource[h].elementUIHint[key].rowSpan - 1;
              break;
            }
          }
        }
      }
    }
    newDataSource = [...state.dataSource];
    newDataSource.splice(index, 1);
    state.dataSource = newDataSource;
    nextTick(() => {
      let columns = state.columns;
      state.columns = columnsHandler(columns)
    })
  } else if (e.key === 'addColumn') {
    index = state.columns.findIndex(column => column.key === record.key);
    index = index + (state.columns[index]?.colSpan || 1);
    addColumn(index);
  } else if (e.key === 'changeCellStyle') {
    if (table === 'tbody') {
      _this.$openModal(<InfoModal type={e.key} record={record} code={code} table={table}/>, {
        defaultButton: true,
        width: '40%',
        title: '修改单元格样式',
        onOk: (modal, compnent, btn) => {
          compnent.formRef.current.validateFields().then(values => {
            btn.setLoading(false);
            modal.close();
            record.elementUIHint = {
              ...record?.elementUIHint,
              [code]: {
                ...record?.elementUIHint?.[code],
                htmlStyle: isJSON(values.htmlStyle) ? JSON.parse(values.htmlStyle || '{}') : undefined,
                isEdit: values.isEdit,
                dataType: values.dataType,
                decimalDigits: values.decimalDigits - 0,
                editField: values.editField,
                cellStyle: values.cellStyle
              }
            };
            index = state.dataSource.findIndex(data => data.key === record.key);
            newDataSource = [...state.dataSource];
            newDataSource[index] = record;
            state.dataSource = newDataSource
            nextTick(() => {
              let columns = state.columns;
              state.columns = columnsHandler(columns)
            })
          });
        }
      });
    } else if (table === 'thead') {
      _this.$openModal(<InfoModal type={e.key} record={record} table={table}/>, {
        defaultButton: true,
        width: '40%',
        title: '修改单元格样式',
        onOk: (modal, compnent, btn) => {
          compnent.formRef.current.validateFields().then(values => {
            btn.setLoading(false);
            modal.close();
            record.elementUIHint = {
              ...record?.elementUIHint,
              htmlStyle: isJSON(values.htmlStyle) ? JSON.parse(values.htmlStyle || '{}') : undefined,
              isEdit: values.isEdit
            };
            newColumns = replaceCell(state.columns, record);
            state.columns = columnsHandler(newColumns)
          });
        }
      });
    }
  } else if (e.key === 'changColumnProp') {
    _this.$openModal(<InfoModal type={e.key} record={record} columns={currentColSort.value}/>, {
      defaultButton: true,
      width: '40%',
      title: '修改列属性',
      onOk: (modal, compnent, btn) => {
        compnent.formRef.current.validateFields().then(values => {
          btn.setLoading(false);
          modal.close();
          newRecord = {
            ...record,
            ...values,
            width: values.width - 0 || values.width,
            dataIndex: values.key,
          };
          newColumns = replaceCell(state.columns, newRecord, '', record.key);
          const re = new RegExp(record.key, 'g');
          newDataSource = state.dataSource.map(data => {
            return JSON.parse(JSON.stringify(data).replace(re, values.key));
          });
          state.columns = columnsHandler(newColumns)
          state.dataSource = newDataSource
        });
      }
    });
  } else if (e.key === 'theadMergeOff') {
    const columnIndex = currentColSort.value.findIndex(item => item.key === record.key);
    for (let i = 0; i < record.colSpan; i++) {
      newRecord = {
        ...currentColSort.value[columnIndex + i],
        colSpan: undefined
      };
      newColumns = replaceCell(state.columns, newRecord, '', newRecord.key);
    }
    state.columns = columnsHandler(newColumns)
  } else if (e.key === 'cellMergeOff') {
    newDataSource = [...state.dataSource];
    recordIndex = state.dataSource.findIndex(item => item.key === record.key);
    const codIndex = currentColSort.value.findIndex(item => item.key === code);
    for (let y = 0; y < (record.elementUIHint[code]?.colSpan || 1); y++) {
      for (let x = 0; x < (record.elementUIHint[code]?.rowSpan || 1); x++) {
        newDataSource[recordIndex + x] = {
          ...newDataSource[recordIndex + x],
          elementUIHint: {
            ...newDataSource[recordIndex + x]?.elementUIHint,
            [currentColSort.value[codIndex + y].key]: {
              ...newDataSource[recordIndex + x].elementUIHint?.[currentColSort.value[codIndex + y].key],
              rowSpan: undefined,
              colSpan: undefined
            }
          }
        };
      }
    }
    state.dataSource = newDataSource
    nextTick(() => {
      let columns = state.columns;
      state.columns = columnsHandler(columns)
    })
  }
  state.mergerColNum = 1;
  state.mergerRowNum = 1;
};
const addRow = (i = 0) => {
  _this.$openModal(<InfoModal type="addRow" columns={currentColSort.value}/>, {
    defaultButton: true,
    width: '40%',
    title: '新增行',
    onOk: (modal, compnent, btn) => {
      compnent.formRef.current.validateFields().then(values => {
        btn.setLoading(false);
        modal.close();
        const rows = [];
        for (let b = 0; b < values.addRowNum; b++) {
          const keyRow = {
            ...values,
            key: Math.uuid(),
          };
          keyRow.elementUIHint = values.isInherit ? {...state.dataSource[i]?.elementUIHint} : {};
          delete keyRow.addRowNum;
          delete keyRow.isInherit;
          rows.push(keyRow);
        }
        const mergerKeyArray = [];
        const newDataSource = [...state.dataSource];
        values.isInherit && currentColSort.value.forEach(item => {
          if (newDataSource[i]?.elementUIHint?.[item.key]?.rowSpan === 0) {
            mergerKeyArray.push(item.key);
          } else if (newDataSource[i]?.elementUIHint?.[item.key]?.rowSpan > 1) {

          }
        });
        mergerKeyArray && mergerKeyArray.forEach(mergerKey => {
          for (let num = i; num > -1; num--) {
            if (newDataSource[num]?.elementUIHint?.[mergerKey]?.rowSpan > 1) {
              newDataSource[num].elementUIHint[mergerKey].rowSpan = newDataSource[num].elementUIHint[mergerKey].rowSpan + values.addRowNum;
              break;
            }
          }
        });
        const regPos = /^\d+(\.\d+)?$/;
        const regNeg = /^(-(([0-9]+\.[0-9]*[1-9][0-9]*)|([0-9]*[1-9][0-9]*\.[0-9]+)|([0-9]*[1-9][0-9]*)))$/;
        if (regPos.test(i) || regNeg.test(i)) {
          newDataSource.splice(i, 0, ...rows);
        } else {
          newDataSource.push(...rows);
        }
        state.dataSource = newDataSource;
        nextTick(() => {
          let columns = state.columns;
          state.columns = columnsHandler(columns)
        })
      });
    }
  });
};
const addColumn = (i = 0) => {
  _this.$openModal(<InfoModal columns={state.columns}/>, {
    defaultButton: true,
    width: '40%',
    title: '新增列',
    onOk: (modal, compnent, btn) => {
      compnent.formRef.current.validateFields().then(values => {
        btn.setLoading(false);
        modal.close();
        const keyRow = {
          ...values,
          dataIndex: values.key,
        };
        keyRow.elementUIHint = {};
        const newColumns = [...state.columns];
        const regPos = /^\d+(\.\d+)?$/;
        const regNeg = /^(-(([0-9]+\.[0-9]*[1-9][0-9]*)|([0-9]*[1-9][0-9]*\.[0-9]+)|([0-9]*[1-9][0-9]*)))$/;
        if (regPos.test(i) || regNeg.test(i)) {
          newColumns.splice(i, 0, keyRow);
        } else {
          newColumns.push(keyRow);
        }
        state.columns = columnsHandler(newColumns)
        nextTick(() => {
          currentColSort.value = columnsSort(state.columns, [])
        })
      });
    }
  });
};
const saveData = () => {
  //保存页面构造数据
  // rest.post('/modelPageConfig/saveModelMetaData',
  //     {
  //         dataSource: JSON.stringify(state.dataSource),
  //         columns: JSON.stringify(state.columns),
  //         modelId: state.modelId,
  //     }).then((data) => {
  //         if (data) {
  //             Message.success("保存成功");
  //         }
  //     }).catch((error) => {
  //         Message.error(error);
  //     });
};
const changeEdit = () => {
  state.reading = false;
  nextTick(() => {
    let columns = state.columns;
    state.columns = columnsHandler(columns)
  })
};
const changeReadOnly = () => {
  state.reading = true;
  nextTick(() => {
    let columns = state.columns;
    state.columns = columnsHandler(columns)
  })
};
const _render = () => {
  return (
      <div class={`${_prefix}-mergerTable-container`}>
        <div class={`${_prefix}-mergerTable-buttons`} style={{display: state.reading ? '' : ''}}>
          <Button style={{margin: '2px'}} onClick={addRow}>新增行</Button>
          <Button style={{margin: '2px'}} onClick={addColumn}>新增列</Button>
          <Button style={{margin: '2px'}} onClick={saveData}>保存模板</Button>
          <Button style={{margin: '2px'}} onClick={changeEdit}>编辑模式</Button>
          <Button style={{margin: '2px'}} onClick={changeReadOnly}>预览模式</Button>
        </div>
        <div class={`${_prefix}-mergerTable-common`}>
          <Table
              columns={state.columns}
              dataSource={state.dataSource}
              className={`${_prefix}-mergerTable`}
              components={{
                body: {
                  row: _renderTableRow,
                  cell: _renderTableCell
                },
                header: {row: _renderTableHeaderRow}
              }}
              bordered
              pagination={false}
          />
        </div>
      </div>
  )
}
</script>

<style></style>
