
/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void BitBtn5Click(int param_1)

{
  undefined1 *puVar1;
  char cVar2;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_20;
  undefined *puStack_1c;
  undefined1 *puStack_18;
  undefined4 uStack_10;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  puStack_18 = &stack0xfffffffc;
  uStack_8 = 0;
  uStack_c = 0;
  uStack_10 = 0;
  puStack_1c = &UNK_006fb643;
  uStack_20 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_20;
  FUN_00406260(&uStack_8,_UNK_006fb59c,1,1);
  cVar2 = FUN_00594b84(*(undefined4 *)PTR_DAT_00a7e550,&uStack_c,&uStack_10);
  if (cVar2 != '\0') {
    FUN_00451ab8(*(undefined4 *)(param_1 + 0x364),uStack_10);
  }
  puVar1 = puStack_18;
  *in_FS_OFFSET = uStack_20;
  puStack_18 = &UNK_006fb64a;
  puStack_1c = &UNK_006fb634;
  FUN_004048b8(&uStack_10,2,puVar1);
  puStack_1c = &UNK_006fb642;
  FUN_00406380(&uStack_8,_UNK_006fb59c);
  return;
}

