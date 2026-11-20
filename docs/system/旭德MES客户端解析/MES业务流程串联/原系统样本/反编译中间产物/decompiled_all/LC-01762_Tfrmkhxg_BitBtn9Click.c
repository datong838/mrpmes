
/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void BitBtn9Click(int param_1)

{
  undefined1 *puVar1;
  int iVar2;
  undefined2 extraout_var;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_1c;
  undefined *puStack_18;
  undefined1 *puStack_14;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  puStack_14 = &stack0xfffffffc;
  uStack_8 = 0;
  uStack_c = 0;
  puStack_18 = &UNK_008b0cd1;
  uStack_1c = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_1c;
  FUN_00451a88(*(undefined4 *)(param_1 + 0x420),&uStack_c);
  FUN_004095b4(uStack_c,&uStack_8);
  iVar2 = FUN_00404b4c(uStack_8);
  if (0 < iVar2) {
    iVar2 = FUN_0044ab1c(&UNK_008b0cec,2,CONCAT22(extraout_var,_UNK_008b0ce0),0);
    if (iVar2 != 6) goto code_r0x008b0cb3;
  }
  FUN_00451ab8(*(undefined4 *)(param_1 + 0x420),0);
  FUN_00404894(DAT_00a806c0 + 0x55c);
code_r0x008b0cb3:
  puVar1 = puStack_14;
  *in_FS_OFFSET = uStack_1c;
  puStack_14 = &UNK_008b0cd8;
  puStack_18 = &UNK_008b0cc8;
  FUN_00404894(&uStack_c,uStack_1c,puVar1);
  puStack_18 = &UNK_008b0cd0;
  FUN_00404894(&uStack_8);
  return;
}

