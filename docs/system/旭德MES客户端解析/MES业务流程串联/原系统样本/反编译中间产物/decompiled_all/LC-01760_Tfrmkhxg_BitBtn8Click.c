
void FUN_008b0b74(int param_1)

{
  undefined1 *puVar1;
  int iVar2;
  undefined2 extraout_var;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_1c;
  undefined1 *puStack_18;
  undefined1 *puStack_14;
  undefined4 local_c;
  undefined4 local_8;
  
  puStack_14 = &stack0xfffffffc;
  local_8 = 0;
  local_c = 0;
  puStack_18 = &LAB_008b0c05;
  uStack_1c = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_1c;
  FUN_00451a88(*(undefined4 *)(param_1 + 0x3d0),&local_c);
  FUN_004095b4(local_c,&local_8);
  iVar2 = FUN_00404b4c(local_8);
  if (0 < iVar2) {
    iVar2 = FUN_0044ab1c(&DAT_008b0c20,2,CONCAT22(extraout_var,DAT_008b0c14),0);
    if (iVar2 != 6) goto LAB_008b0be7;
  }
  FUN_00451ab8(*(undefined4 *)(param_1 + 0x3d0),0);
  FUN_00404894(DAT_00a806c0 + 0x55c);
LAB_008b0be7:
  puVar1 = puStack_14;
  *in_FS_OFFSET = uStack_1c;
  puStack_14 = &LAB_008b0c0c;
  puStack_18 = (undefined1 *)0x8b0bfc;
  FUN_00404894(&local_c,uStack_1c,puVar1);
  puStack_18 = (undefined1 *)0x8b0c04;
  FUN_00404894(&local_8);
  return;
}

