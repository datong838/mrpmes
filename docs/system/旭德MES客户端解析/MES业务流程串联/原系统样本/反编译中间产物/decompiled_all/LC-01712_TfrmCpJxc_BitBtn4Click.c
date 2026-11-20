
void FUN_007aafec(int param_1)

{
  undefined1 *puVar1;
  char cVar2;
  int iVar3;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_28;
  undefined1 *puStack_24;
  undefined1 *puStack_20;
  undefined4 local_18;
  undefined4 local_14;
  undefined4 local_10;
  undefined4 local_c;
  undefined4 local_8;
  
  puStack_20 = &stack0xfffffffc;
  local_8 = 0;
  local_c = 0;
  local_10 = 0;
  local_14 = 0;
  local_18 = 0;
  puStack_24 = &LAB_007ab0c7;
  uStack_28 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_28;
  FUN_00404894(&local_8);
  cVar2 = (**(code **)(**(int **)(param_1 + 0x328) + 0xc4))();
  if (cVar2 != '\0') {
    FUN_00451a88(*(undefined4 *)(param_1 + 0x32c),&local_18);
    FUN_004095b4(local_18,&local_14);
    iVar3 = FUN_00404b4c(local_14);
    if (iVar3 != 0) goto LAB_007ab04e;
  }
  FUN_00404894(&local_8);
LAB_007ab04e:
  cVar2 = FUN_005b8cf4(*(undefined4 *)PTR_DAT_00a7d680,&local_8,0,0,1,0,0,&local_10,0,&local_c);
  if (cVar2 != '\0') {
    FUN_004048e8(param_1 + 0x454,local_8);
    FUN_00451ab8(*(undefined4 *)(param_1 + 0x32c),*(undefined4 *)(param_1 + 0x454));
    (**(code **)(**(int **)(param_1 + 0x328) + 200))(*(int **)(param_1 + 0x328),1);
  }
  puVar1 = puStack_20;
  *in_FS_OFFSET = uStack_28;
  puStack_20 = &LAB_007ab0ce;
  puStack_24 = (undefined1 *)0x7ab0b9;
  FUN_00404894(&local_18,uStack_28,puVar1);
  puStack_24 = (undefined1 *)0x7ab0c6;
  FUN_004048b8(&local_14,4);
  return;
}

