
/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void BitBtn10Click(int param_1)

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
  puStack_18 = &UNK_008b0d95;
  uStack_1c = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_1c;
  FUN_00451a88(*(undefined4 *)(param_1 + 0x4e8),&uStack_c);
  FUN_004095b4(uStack_c,&uStack_8);
  iVar2 = FUN_00404b4c(uStack_8);
  if (0 < iVar2) {
    iVar2 = FUN_0044ab1c(&UNK_008b0db0,2,CONCAT22(extraout_var,_UNK_008b0da4),0);
    if (iVar2 != 6) goto code_r0x008b0d77;
  }
  FUN_00451ab8(*(undefined4 *)(param_1 + 0x4e8),0);
  FUN_00404894(param_1 + 0x554);
code_r0x008b0d77:
  puVar1 = puStack_14;
  *in_FS_OFFSET = uStack_1c;
  puStack_14 = &UNK_008b0d9c;
  puStack_18 = &UNK_008b0d8c;
  FUN_00404894(&uStack_c,uStack_1c,puVar1);
  puStack_18 = &UNK_008b0d94;
  FUN_00404894(&uStack_8);
  return;
}

