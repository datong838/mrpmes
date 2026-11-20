
void FUN_009fa73c(int param_1)

{
  undefined1 *puVar1;
  char cVar2;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_1c;
  undefined1 *puStack_18;
  undefined1 *puStack_14;
  undefined4 local_c;
  undefined4 local_8;
  
  puStack_14 = &stack0xfffffffc;
  local_8 = 0;
  local_c = 0;
  puStack_18 = &LAB_009fa7a3;
  uStack_1c = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_1c;
  cVar2 = FUN_00594b84(*(undefined4 *)PTR_DAT_00a7e550,&local_8,&local_c);
  if (cVar2 != '\0') {
    FUN_00451ab8(*(undefined4 *)(param_1 + 0x3c0),local_c);
    (**(code **)(**(int **)(param_1 + 0x3bc) + 200))(*(int **)(param_1 + 0x3bc),1);
  }
  puVar1 = puStack_14;
  *in_FS_OFFSET = uStack_1c;
  puStack_14 = &LAB_009fa7aa;
  puStack_18 = (undefined1 *)0x9fa7a2;
  FUN_004048b8(&local_c,2,puVar1);
  return;
}

