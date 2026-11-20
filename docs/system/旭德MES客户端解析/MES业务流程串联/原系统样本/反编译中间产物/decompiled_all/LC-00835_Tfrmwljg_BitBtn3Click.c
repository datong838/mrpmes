
void FUN_0096da04(int param_1)

{
  char cVar1;
  undefined4 *in_FS_OFFSET;
  undefined4 uVar2;
  undefined4 uVar3;
  undefined4 uStack_20;
  undefined1 *puStack_1c;
  undefined1 *puStack_18;
  undefined4 local_10;
  undefined4 local_c;
  undefined4 local_8;
  
  puStack_18 = &stack0xfffffffc;
  local_8 = 0;
  local_c = 0;
  local_10 = 0;
  puStack_1c = &LAB_0096da92;
  uStack_20 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_20;
  uVar3 = 0;
  uVar2 = 0;
  cVar1 = FUN_005b9188(*(undefined4 *)PTR_DAT_00a7d680,&local_c,0,0,0,0,0,0,0,&local_10,0,&local_8);
  if (cVar1 != '\0') {
    FUN_00451ab8(*(undefined4 *)(param_1 + 0x330),local_c);
    (**(code **)(**(int **)(param_1 + 0x32c) + 200))(*(int **)(param_1 + 0x32c),1);
    (**(code **)(**(int **)(param_1 + 0x368) + 200))(*(int **)(param_1 + 0x368),0);
  }
  *in_FS_OFFSET = uVar2;
  FUN_004048b8(&local_10,3,uVar3,&LAB_0096da99);
  return;
}

