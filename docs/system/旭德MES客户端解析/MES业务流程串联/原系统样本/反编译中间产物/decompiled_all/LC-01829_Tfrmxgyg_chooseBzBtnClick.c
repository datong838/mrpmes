
void FUN_0089dcc0(int param_1)

{
  undefined1 *puVar1;
  char cVar2;
  int *in_FS_OFFSET;
  int iStack_20;
  undefined1 *puStack_1c;
  undefined1 *puStack_18;
  undefined4 local_10;
  undefined4 local_c;
  undefined4 local_8;
  
  puStack_18 = &stack0xfffffffc;
  local_8 = 0;
  local_c = 0;
  local_10 = 0;
  puStack_1c = &LAB_0089dd2b;
  iStack_20 = *in_FS_OFFSET;
  *in_FS_OFFSET = (int)&iStack_20;
  cVar2 = FUN_00619d24(*(undefined4 *)PTR_DAT_00a7da20,&local_c,&local_8);
  if (cVar2 != '\0') {
    FUN_00451ab8(*(undefined4 *)(param_1 + 0x45c),local_c);
    FUN_004048e8(param_1 + 0x4c0,local_8);
  }
  puVar1 = puStack_1c;
  *in_FS_OFFSET = (int)&local_10;
  puStack_1c = &LAB_0089dd32;
  iStack_20 = 0x89dd2a;
  FUN_004048b8(&local_10,3,puVar1);
  return;
}

