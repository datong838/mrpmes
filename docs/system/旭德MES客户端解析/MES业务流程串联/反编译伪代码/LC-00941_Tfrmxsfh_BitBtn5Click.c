
void FUN_005c4fd0(int param_1)

{
  undefined1 *puVar1;
  char cVar2;
  undefined4 *in_FS_OFFSET;
  undefined4 uVar3;
  undefined1 *puStack_20;
  undefined1 *puStack_1c;
  undefined1 *puStack_18;
  undefined4 local_10;
  undefined4 local_c;
  undefined4 local_8;
  
  puStack_18 = &stack0xfffffffc;
  local_8 = 0;
  local_c = 0;
  local_10 = 0;
  puStack_1c = &LAB_005c504d;
  puStack_20 = (undefined1 *)*in_FS_OFFSET;
  *in_FS_OFFSET = &puStack_20;
  uVar3 = 0;
  cVar2 = FUN_0084c7c0(*(undefined4 *)PTR_DAT_00a7e1fc,&local_8,&local_c,0,&local_10);
  if (cVar2 != '\0') {
    FUN_00451ab8(*(undefined4 *)(param_1 + 0x40c),local_c);
    FUN_004048e8(param_1 + 0x444,local_8);
    (**(code **)(**(int **)(param_1 + 0x404) + 200))(*(int **)(param_1 + 0x404),1);
  }
  puVar1 = puStack_20;
  *in_FS_OFFSET = uVar3;
  puStack_20 = &LAB_005c5054;
  FUN_004048b8(&local_10,3,puVar1);
  return;
}

