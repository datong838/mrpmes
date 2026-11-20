
void FUN_009fa7b0(int param_1)

{
  undefined1 *puVar1;
  char cVar2;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_18;
  undefined1 *puStack_14;
  undefined1 *puStack_10;
  undefined4 local_8;
  
  puStack_10 = &stack0xfffffffc;
  local_8 = 0;
  puStack_14 = &LAB_009fa80d;
  uStack_18 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_18;
  cVar2 = FUN_007d0190(*(undefined4 *)PTR_DAT_00a7da2c,&local_8);
  if (cVar2 != '\0') {
    FUN_00451ab8(*(undefined4 *)(param_1 + 0x3c8),local_8);
    (**(code **)(**(int **)(param_1 + 0x3c4) + 200))(*(int **)(param_1 + 0x3c4),1);
  }
  puVar1 = puStack_10;
  *in_FS_OFFSET = uStack_18;
  puStack_10 = &LAB_009fa814;
  puStack_14 = (undefined1 *)0x9fa80c;
  FUN_00404894(&local_8,uStack_18,puVar1);
  return;
}

