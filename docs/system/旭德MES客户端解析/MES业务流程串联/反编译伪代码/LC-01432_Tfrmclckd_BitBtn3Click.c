
/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void BitBtn3Click(int param_1)

{
  undefined *puVar1;
  char cVar2;
  undefined2 extraout_var;
  undefined4 *in_FS_OFFSET;
  undefined1 uVar3;
  undefined4 *puVar4;
  undefined *puStack_28;
  undefined *puStack_24;
  undefined1 *puStack_20;
  undefined4 uStack_18;
  undefined4 uStack_14;
  undefined4 uStack_10;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  puStack_20 = &stack0xfffffffc;
  uStack_8 = 0;
  uStack_c = 0;
  uStack_10 = 0;
  uStack_14 = 0;
  uStack_18 = 0;
  puStack_24 = &UNK_007c55f2;
  puStack_28 = (undefined *)*in_FS_OFFSET;
  *in_FS_OFFSET = &puStack_28;
  cVar2 = FUN_0084cb28(*(undefined4 *)PTR_DAT_00a7e1fc,&uStack_8,&uStack_c);
  uVar3 = cVar2 == '\0';
  if (!(bool)uVar3) {
    FUN_004095b4(uStack_8,&uStack_10);
    FUN_00404c90(uStack_10,&UNK_007c5608);
    if ((bool)uVar3) {
      puVar4 = &uStack_14;
      FUN_00451a88(*(undefined4 *)(*(int *)PTR_DAT_00a7dd1c + 0x30c),&uStack_18);
      FUN_00404da4(uStack_18,0x7f,1,puVar4);
      FUN_00404c90(uStack_14,&UNK_007c5614);
      if ((bool)uVar3) {
        FUN_0044ab1c(&UNK_007c5624,0,CONCAT22(extraout_var,_UNK_007c5618),0);
        goto code_r0x007c55ca;
      }
    }
    FUN_00451ab8(*(undefined4 *)(param_1 + 0x330),uStack_c);
    FUN_00451ab8(*(undefined4 *)(param_1 + 0x398),uStack_8);
  }
code_r0x007c55ca:
  puVar1 = puStack_24;
  *in_FS_OFFSET = 1;
  puStack_24 = &UNK_007c55f9;
  puStack_28 = &UNK_007c55e4;
  FUN_004048b8(&uStack_18,2,puVar1);
  puStack_28 = &UNK_007c55f1;
  FUN_004048b8(&uStack_10,3);
  return;
}

